"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { AxiosResponse } from "axios";
import type { ApiResponse } from "./api";

// ── Generic fetch hook ─────────────────────────────────────────
interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useApi<T>(
  fetcher: () => Promise<AxiosResponse<ApiResponse<T>>>,
  deps: unknown[] = [],
  skip = false
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (skip) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetcher();
      if (mountedRef.current) {
        setData(res.data.data);
      }
    } catch (err: any) {
      if (mountedRef.current) {
        setError(err.response?.data?.error || err.message || "Something went wrong");
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => {
      mountedRef.current = false;
    };
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// ── Paginated fetch hook ───────────────────────────────────────
interface UsePaginatedState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  hasMore: boolean;
  loadMore: () => void;
  refetch: () => void;
}

export function usePaginatedApi<T>(
  fetcher: (page: number) => Promise<AxiosResponse>,
  deps: unknown[] = []
): UsePaginatedState<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const mountedRef = useRef(true);

  const fetchPage = useCallback(
    async (pageNum: number, append = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetcher(pageNum);
        if (mountedRef.current) {
          const items = res.data.data || [];
          setData((prev) => (append ? [...prev, ...items] : items));
          if (res.data.meta) {
            setTotalPages(res.data.meta.totalPages || 1);
          }
        }
      } catch (err: any) {
        if (mountedRef.current) {
          setError(err.response?.data?.error || err.message || "Something went wrong");
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps
  );

  useEffect(() => {
    mountedRef.current = true;
    setPage(1);
    fetchPage(1);
    return () => {
      mountedRef.current = false;
    };
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (page < totalPages && !loading) {
      const next = page + 1;
      setPage(next);
      fetchPage(next, true);
    }
  }, [page, totalPages, loading, fetchPage]);

  const refetch = useCallback(() => {
    setPage(1);
    fetchPage(1);
  }, [fetchPage]);

  return {
    data,
    loading,
    error,
    page,
    totalPages,
    hasMore: page < totalPages,
    loadMore,
    refetch,
  };
}

// ── Mutation hook ──────────────────────────────────────────────
interface UseMutationState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  mutate: (...args: any[]) => Promise<T | null>;
  reset: () => void;
}

export function useMutation<T>(
  mutationFn: (...args: any[]) => Promise<AxiosResponse>
): UseMutationState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (...args: any[]) => {
      setLoading(true);
      setError(null);
      try {
        const res = await mutationFn(...args);
        const result = res.data?.data ?? null;
        setData(result);
        return result;
      } catch (err: any) {
        const msg = err.response?.data?.error || err.message || "Something went wrong";
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [mutationFn]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, mutate, reset };
}
