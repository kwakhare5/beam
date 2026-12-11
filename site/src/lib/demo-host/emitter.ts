export interface Emitter<T> {
  subscribe: (fn: (value: T) => void) => () => void;
  emit: (value: T) => void;
}

export function createEmitter<T>(): Emitter<T> {
  const listeners = new Set<(value: T) => void>();
  return {
    subscribe: (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    emit: (value) => {
      listeners.forEach((fn) => fn(value));
    },
  };
}
