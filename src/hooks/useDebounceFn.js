/**
 * @author：姚嘉东
 * @description：防抖 hook —— 传函数
 * @date：2020/4/20
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import useOnUnmount from './useOnUnmount';

export default function useDebounceFn(fn, delay = 200, deps = []) {
  const timeout = useRef();
  useOnUnmount(() => {
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }
  });
  return useCallback(() => {
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }
    timeout.current = setTimeout(() => {
      fn && fn(...deps);
      timeout.current = null;
    }, delay);
  }, deps);
}
