'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BotDifficulty, findBestMove } from './ai';
import { parseFen } from '../xiangqi/engine';
import type { WorkerRequest, WorkerResponse } from './worker';

export interface EngineMoveResult {
  bestMoveIccs: string | null;
  score: number;
  depthReached: number;
}

/**
 * React hook managing a background Web Worker for non-blocking Xiangqi AI search,
 * with graceful main-thread async fallback if Web Workers aren't available.
 */
export function useEngineWorker() {
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);
  const pendingRef = useRef<Map<number, (res: EngineMoveResult) => void>>(new Map());
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') return;
    try {
      const worker = new Worker(new URL('./worker.ts', import.meta.url));
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const { id, bestMoveIccs, score, depthReached } = event.data;
        const resolver = pendingRef.current.get(id);
        if (resolver) {
          pendingRef.current.delete(id);
          setThinking(pendingRef.current.size > 0);
          resolver({ bestMoveIccs, score, depthReached });
        }
      };
      worker.onerror = () => {
        // Fallback handled on demand if worker fails to load
        workerRef.current = null;
      };
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
    }
  }, []);

  const requestMove = useCallback(
    (fen: string, difficulty: BotDifficulty, timeLimitMs = 1100): Promise<EngineMoveResult> => {
      setThinking(true);
      const worker = workerRef.current;

      if (worker) {
        return new Promise<EngineMoveResult>((resolve) => {
          const id = ++reqIdRef.current;
          pendingRef.current.set(id, resolve);
          const payload: WorkerRequest = { id, fen, difficulty, timeLimitMs };
          worker.postMessage(payload);
        });
      }

      // Graceful async fallback
      return new Promise<EngineMoveResult>((resolve) => {
        setTimeout(() => {
          const state = parseFen(fen);
          const res = findBestMove(state, difficulty, timeLimitMs);
          setThinking(false);
          resolve({
            bestMoveIccs: res.bestMove ? res.bestMove.iccs : null,
            score: res.score,
            depthReached: res.depthReached,
          });
        }, 120);
      });
    },
    []
  );

  return { requestMove, thinking };
}
