/**
 * @author：姚嘉东
 * @description：获取组件上一轮的 props 或 state
 * @date：2020/4/18
 */

import { useEffect, useRef } from 'react';

export default function usePrevious(value) {
  const ref = useRef();
  // 默认情况下，useEffect 只会在组件挂载及 !!!组件更新完成时!!! 执行
  // 当组件更新完毕时，这里的 useEffect 才会执行，然后设置最新的值
  // 所以当调用当前自定义 hook 的组件处于更新状态时，从当前自定义 hook 取到的值是上一次的值
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
