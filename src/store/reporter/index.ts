import reducers from './reducers';
import effects from './effects';
import { createModel } from '@/.xylib';
/**
 * customStatus: 自定义状态
 * 0 未发起连线，初始状态
 * 1 通话中
 * 2 连麦拨号中
 * 3 嘉宾已拒绝
 * 4 嘉宾断开状态（主动断开、异常状态）
 */
const initState = {
  reporterList: [], //记者列表
};

export default createModel({
  name: 'reporter',
  state: initState,
  reducers,
  effects,
});
