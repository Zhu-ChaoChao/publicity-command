/**
 * @author：姚嘉东
 * @description：防抖 hook —— 传值
 * @date：2020/4/20
 */
import { useEffect, useRef, useState } from 'react';

export default function useDebounce(value, delay = 200) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const timeout = useRef();
  useEffect(() => {
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }
    timeout.current = setTimeout(() => {
      timeout.current = null;
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(timeout.current);
      timeout.current = null;
    };
  }, [value, delay]);
  return debouncedValue;
}
