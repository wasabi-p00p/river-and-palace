'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnalysisLine,
  AnalysisSnapshot,
  formatUciPvLine,
  parseFairyUciMove,
  parseUciInfoLine,
} from './fairyStockfish';
import { parseFen } from '../xiangqi/engine';
import { findBestMove } from './ai';
import { Color } from '../xiangqi/types';

interface FairyStockfishInstance {
  postMessage: (cmd: string) => void;
  addMessageListener: (cb: (line: string) => void) => void;
  removeMessageListener?: (cb: (line: string) => void) => void;
  terminate?: () => void;
}

type FairyStockfishFactory = (opts?: {
  locateFile?: (path: string) => string;
}) => Promise<FairyStockfishInstance>;

declare global {
  interface Window {
    Stockfish?: FairyStockfishFactory;
  }
}

const INITIAL_SNAPSHOT: AnalysisSnapshot = {
  engineName: 'Fairy-Stockfish WASM',
  ready: false,
  analyzing: false,
  depth: 0,
  nodes: 0,
  nps: 0,
  redAdvantageCp: 0,
  mateIn: null,
  lines: [],
  error: null,
};

let scriptLoadPromise: Promise<FairyStockfishFactory> | null = null;

function loadFairyStockfishScript(): Promise<FairyStockfishFactory> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.Stockfish) {
    return Promise.resolve(window.Stockfish);
  }
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise<FairyStockfishFactory>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/engine/fairy-stockfish/stockfish.js';
    script.async = true;
    script.onload = () => {
      if (typeof window.Stockfish === 'function') {
        resolve(window.Stockfish);
      } else {
        reject(new Error('Fairy-Stockfish factory not found on window'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Fairy-Stockfish WASM script'));
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export interface UseGrandmasterAnalyzerOptions {
  enabled: boolean;
  fen: string;
  targetDepth?: number;
  multiPv?: number;
}

/**
 * Single-threaded Fairy-Stockfish WASM Grandmaster Analyzer hook (`Threads=1`).
 * Runs client-side via WASM SIMD when Cross-Origin Isolation is active, and
 * gracefully falls back to the local TypeScript engine if SharedArrayBuffer is unavailable.
 */
export function useGrandmasterAnalyzer({
  enabled,
  fen,
  targetDepth = 14,
  multiPv = 3,
}: UseGrandmasterAnalyzerOptions) {
  const [snapshot, setSnapshot] = useState<AnalysisSnapshot>(INITIAL_SNAPSHOT);
  const engineRef = useRef<FairyStockfishInstance | null>(null);
  const usingFallbackRef = useRef(false);
  const activeFenRef = useRef(fen);
  const activeSideRef = useRef<Color>('red');
  const linesMapRef = useRef<Map<number, AnalysisLine>>(new Map());
  const bestMoveResolversRef = useRef<Array<(iccs: string | null) => void>>([]);

  // Initialize Fairy-Stockfish WASM lazily only when enabled
  useEffect(() => {
    if (!enabled) return;
    if (engineRef.current || usingFallbackRef.current) return;

    let cancelled = false;

    const init = async () => {
      const canUseWasm =
        typeof window !== 'undefined' &&
        typeof SharedArrayBuffer !== 'undefined' &&
        window.crossOriginIsolated === true;

      if (!canUseWasm) {
        usingFallbackRef.current = true;
        setSnapshot((prev) => ({
          ...prev,
          engineName: 'Local TS Engine',
          ready: true,
          error: null,
        }));
        return;
      }

      try {
        const factory = await loadFairyStockfishScript();
        if (cancelled) return;

        const sf = await factory({
          locateFile: (file: string) => `/engine/fairy-stockfish/${file}`,
        });
        if (cancelled) {
          sf.terminate?.();
          return;
        }

        const listener = (line: string) => {
          if (typeof line !== 'string') return;

          if (line === 'uciok') {
            sf.postMessage('setoption name UCI_Variant value xiangqi');
            sf.postMessage('setoption name Threads value 1');
            sf.postMessage(`setoption name MultiPV value ${multiPv}`);
            sf.postMessage('setoption name Hash value 32');
            sf.postMessage('isready');
            return;
          }

          if (line === 'readyok') {
            setSnapshot((prev) => ({
              ...prev,
              engineName: 'Fairy-Stockfish WASM',
              ready: true,
              error: null,
            }));
            return;
          }

          if (line.startsWith('info ')) {
            const parsed = parseUciInfoLine(line, activeSideRef.current);
            if (!parsed) return;
            const pvMoves = formatUciPvLine(activeFenRef.current, parsed.pvTokens, 7);
            if (pvMoves.length === 0) return;

            linesMapRef.current.set(parsed.multipv, {
              multipv: parsed.multipv,
              depth: parsed.depth,
              scoreCp: parsed.scoreCp,
              mateIn: parsed.mateIn,
              nodes: parsed.nodes,
              nps: parsed.nps,
              timeMs: parsed.timeMs,
              pvMoves,
            });

            const sortedLines = Array.from(linesMapRef.current.values()).sort(
              (a, b) => a.multipv - b.multipv
            );
            const top = sortedLines[0];

            setSnapshot({
              engineName: 'Fairy-Stockfish WASM',
              ready: true,
              analyzing: parsed.depth < targetDepth,
              depth: top?.depth ?? parsed.depth,
              nodes: parsed.nodes,
              nps: parsed.nps,
              redAdvantageCp:
                top?.mateIn !== null && top?.mateIn !== undefined
                  ? top.mateIn > 0
                    ? 10000
                    : -10000
                  : top?.scoreCp ?? 0,
              mateIn: top?.mateIn ?? null,
              lines: sortedLines,
              error: null,
            });
            return;
          }

          if (line.startsWith('bestmove ')) {
            const uciBest = line.split(/\s+/)[1];
            const parsed = uciBest && uciBest !== '(none)' ? parseFairyUciMove(uciBest) : null;
            setSnapshot((prev) => ({ ...prev, analyzing: false }));
            const resolvers = bestMoveResolversRef.current.splice(0);
            resolvers.forEach((fn) => fn(parsed ? parsed.iccs : null));
          }
        };

        sf.addMessageListener(listener);
        engineRef.current = sf;
        sf.postMessage('uci');
      } catch {
        if (cancelled) return;
        usingFallbackRef.current = true;
        setSnapshot((prev) => ({
          ...prev,
          engineName: 'Local TS Engine',
          ready: true,
          error: null,
        }));
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [enabled, multiPv, targetDepth]);

  // Terminate WASM instance cleanly on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        try {
          engineRef.current.postMessage('stop');
          engineRef.current.postMessage('quit');
          engineRef.current.terminate?.();
        } catch {
          // Ignore teardown noise
        }
        engineRef.current = null;
      }
    };
  }, []);

  // Re-run analysis whenever FEN or enabled changes
  useEffect(() => {
    if (!enabled) {
      if (engineRef.current) {
        engineRef.current.postMessage('stop');
      }
      setSnapshot((prev) => ({ ...prev, analyzing: false }));
      return;
    }

    let parsedState;
    try {
      parsedState = parseFen(fen);
    } catch {
      return;
    }

    activeFenRef.current = fen;
    activeSideRef.current = parsedState.turn;
    linesMapRef.current.clear();

    if (parsedState.status !== 'playing') {
      const winnerCp = parsedState.status === 'red_wins' ? 10000 : -10000;
      setSnapshot((prev) => ({
        ...prev,
        analyzing: false,
        redAdvantageCp: parsedState.status === 'draw' ? 0 : winnerCp,
        mateIn: parsedState.status === 'draw' ? null : parsedState.status === 'red_wins' ? 0 : 0,
        lines: [],
      }));
      return;
    }

    // Fairy-Stockfish WASM search
    if (engineRef.current && snapshot.ready && !usingFallbackRef.current) {
      setSnapshot((prev) => ({
        ...prev,
        analyzing: true,
        depth: 0,
        lines: [],
      }));
      engineRef.current.postMessage('stop');
      engineRef.current.postMessage(`position fen ${fen}`);
      engineRef.current.postMessage(`go depth ${targetDepth}`);
      return;
    }

    // Graceful Local TS fallback if SharedArrayBuffer is unavailable
    if (usingFallbackRef.current) {
      setSnapshot((prev) => ({ ...prev, analyzing: true }));
      const timer = setTimeout(() => {
        const res = findBestMove(parsedState, 'tactician', 650);
        const sign = parsedState.turn === 'red' ? 1 : -1;
        const cp = res.score * sign;
        const mateIn = Math.abs(res.score) > 80000 ? (cp > 0 ? 1 : -1) : null;
        const topLine: AnalysisLine[] = res.bestMove
          ? [
              {
                multipv: 1,
                depth: res.depthReached,
                scoreCp: mateIn === null ? cp : null,
                mateIn,
                nodes: 0,
                nps: 0,
                timeMs: 200,
                pvMoves: [
                  {
                    uci: res.bestMove.iccs,
                    iccs: res.bestMove.iccs,
                    from: res.bestMove.from,
                    to: res.bestMove.to,
                    notation: res.bestMove.notation,
                    hanziNotation: res.bestMove.hanziNotation,
                    color: res.bestMove.piece.color,
                  },
                ],
              },
            ]
          : [];

        setSnapshot({
          engineName: 'Local TS Engine',
          ready: true,
          analyzing: false,
          depth: res.depthReached,
          nodes: 0,
          nps: 0,
          redAdvantageCp: cp,
          mateIn,
          lines: topLine,
          error: null,
        });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [enabled, fen, snapshot.ready, targetDepth]);

  const stopAnalysis = useCallback(() => {
    engineRef.current?.postMessage('stop');
    setSnapshot((prev) => ({ ...prev, analyzing: false }));
  }, []);

  return {
    analysis: snapshot,
    stopAnalysis,
  };
}
