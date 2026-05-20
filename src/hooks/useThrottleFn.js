/**
 * @author：姚嘉东
 * @description：节流 hook—— 传函数
 * @date：2020/4/20
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import useOnUnmount from './useOnUnmount';

export default function useThrottleFn(fn, delay = 200, deps = []) {
  const timeout = useRef();
  useOnUnmount(() => {
    timeout.current && clearTimeout(timeout.current);
  });
  return useCallback(() => {
    if (!timeout.current) {
      timeout.current = setTimeout(() => {
        fn && fn(...deps);
        timeout.current = null;
      }, delay);
    }
  }, deps);
}
