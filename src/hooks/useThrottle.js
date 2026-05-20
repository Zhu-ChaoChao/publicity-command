/**
 * @author：姚嘉东
 * @description：节流 hook —— 传值
 * @date：2020/5/6
 */
// import { useEffect, useRef, useState } from 'react';
// export default function useThrottle(value: any, delay = 300) {
//     const [throttledValue, setThrottledValue] = useState(value);
//     // const [timeoutId, setTimeoutId] = useState<number>(null);
//     const timeout = useRef<ReturnType<typeof setTimeout>>();
//
//     useEffect(() => {
//         if (!timeout.current) {
//             timeout.current = setTimeout(() => {
//                 setThrottledValue(value);
//                 timeout.current = null;
//             }, delay);
//         }
//     }, [value, delay]);
//     return throttledValue;
// }
