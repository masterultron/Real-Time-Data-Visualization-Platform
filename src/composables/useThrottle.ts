import { ref } from 'vue';

export function useThrottle<T extends (...args: unknown[]) => void>(fn: T, delay: number) {
  let last = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn(...args);
    }
  };
}

export function useDebounce<T>(value: T, delay = 300) {
  const debounced = ref<T>(value);
  let timer: ReturnType<typeof setTimeout>;
  
  function update(newVal: T) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      debounced.value = newVal as T;
    }, delay);
  }

  return { debounced, update };
}