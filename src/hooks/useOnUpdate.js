/**
 * @author：姚嘉东
 * @description：模拟 componentDidUpdate
 * @date：2020/4/20
 */
import { useEffect, useRef } from 'react';

export default function useOnUpdate(fn, dep) {
  const ref = useRef({ fn, mounted: false });
  ref.current.fn = fn;

  useEffect(() => {
    // 首次渲染不执行
    if (!ref.current.mounted) {
      ref.current.mounted = true;
    } else {
      ref.current.fn();
    }
  }, dep);
}
