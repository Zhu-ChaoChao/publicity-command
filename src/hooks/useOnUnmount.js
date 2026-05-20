/**
 * @author：姚嘉东
 * @description：模拟 componentWillUnmount
 * @date：2020/4/20
 */
import { useEffect } from 'react';

export default function useOnUnmount(fn) {
  useEffect(() => {
    return () => {
      fn();
    };
  }, []);
}
