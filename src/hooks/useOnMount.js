/**
 * @author：姚嘉东
 * @description：模拟 componentDidMount
 * @date：2020/4/20
 */
import { useEffect } from 'react';

export default function useOnMount(fn) {
  useEffect(() => {
    fn();
  }, []); // 第二个参数设置为[], 表示不必对任何数据， 所以只在首次渲染时调用
}
