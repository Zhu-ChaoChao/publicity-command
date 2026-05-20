/**
 * @author：姚嘉东
 * @description：滚动事件——向下滚动——公共逻辑封装
 * @date：2020/4/20
 */
import React, { useCallback } from 'react';

export default function useScrollDownFn(callback, distance = 50, args = []) {
  return useCallback((ev) => {
    if (
      ev.currentTarget.offsetHeight + ev.currentTarget.scrollTop >
      ev.currentTarget.scrollHeight - distance
    ) {
      callback && callback(...args, ev);
    }
  }, args);
}
