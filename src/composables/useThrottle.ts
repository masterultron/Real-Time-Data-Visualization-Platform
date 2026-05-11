export function useThrottle<T extends (...args: never[]) => void>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let last = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn(...args);
    }
  };
}

export function useDebounce<T>(initialValue: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  let _val = initialValue;

  function update(newVal: T, cb: (v: T) => void) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      _val = newVal;
      cb(_val);
    }, delay);
  }

  return { update };
}