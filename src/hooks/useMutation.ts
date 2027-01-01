"use client";
import { useRef, useState } from "react";
import { useRouter } from "waku";

export type Send = (
  request: () => Promise<{ ok: boolean; status: number }>,
  failure: string,
  failureByStatus?: Record<number, string>,
) => Promise<boolean>;

export function useMutation() {
  const router = useRouter();
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send: Send = async (request, failure, failureByStatus = {}) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setPending(true);
    setError(null);
    try {
      const res = await request();
      if (!res.ok) {
        setError(failureByStatus[res.status] ?? failure);
        return false;
      }
      router.reload();
      return true;
    } catch {
      setError(failure);
      return false;
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };

  const clearError = () => setError(null);

  return { send, pending, error, clearError };
}
