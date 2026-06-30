"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// ============================================================
// useDebounce
// ============================================================

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// ============================================================
// useLocalStorage
// ============================================================

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return defaultValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setStoredValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      try {
        const valueToStore =
          newValue instanceof Function ? newValue(value) : newValue;
        setValue(valueToStore);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        console.warn(`useLocalStorage: failed to set "${key}"`, error);
      }
    },
    [key, value]
  );

  const removeValue = useCallback(() => {
    try {
      setValue(defaultValue);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(key);
      }
    } catch {}
  }, [key, defaultValue]);

  return [value, setStoredValue, removeValue] as const;
}

// ============================================================
// useWorkOrder
// ============================================================

export function useWorkOrder(id: string) {
  return useQuery({
    queryKey: ["workOrder", id],
    queryFn: async () => {
      const res = await fetch(`/api/workorders/${id}`);
      if (!res.ok) throw new Error("Failed to fetch work order");
      const data = await res.json();
      return data.data;
    },
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useWorkOrders(params?: Record<string, string>) {
  const query = params
    ? "?" + new URLSearchParams(params).toString()
    : "";

  return useQuery({
    queryKey: ["workOrders", params],
    queryFn: async () => {
      const res = await fetch(`/api/workorders${query}`);
      if (!res.ok) throw new Error("Failed to fetch work orders");
      const data = await res.json();
      return data;
    },
    staleTime: 30_000,
  });
}

export function useUpdateWorkOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Record<string, unknown>;
    }) => {
      const res = await fetch(`/api/workorders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error ?? "Update failed");
      }
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["workOrder", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["workOrders"] });
    },
  });
}

// ============================================================
// useAutosave
// ============================================================

export function useAutosave<T>(
  data: T,
  onSave: (data: T) => Promise<void>,
  intervalMs = 30_000
) {
  const savedDataRef = useRef(data);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (JSON.stringify(data) === JSON.stringify(savedDataRef.current)) return;

      setIsSaving(true);
      try {
        await onSave(data);
        savedDataRef.current = data;
        setLastSaved(new Date());
      } catch (e) {
        console.error("Autosave failed:", e);
      } finally {
        setIsSaving(false);
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [data, onSave, intervalMs]);

  const saveNow = useCallback(async () => {
    setIsSaving(true);
    try {
      await onSave(data);
      savedDataRef.current = data;
      setLastSaved(new Date());
    } finally {
      setIsSaving(false);
    }
  }, [data, onSave]);

  return { lastSaved, isSaving, saveNow };
}

// ============================================================
// useIntersection (for infinite scroll)
// ============================================================

export function useIntersection(
  elementRef: React.RefObject<Element>,
  options?: IntersectionObserverInit
) {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(el);
    return () => observer.disconnect();
  }, [elementRef, options]);

  return isIntersecting;
}

// ============================================================
// useKeyboard
// ============================================================

export function useKeyboard(
  key: string,
  callback: (e: KeyboardEvent) => void,
  deps: React.DependencyList = []
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === key) callback(e);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
