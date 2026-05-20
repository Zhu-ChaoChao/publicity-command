import reducers from './reducers';
import effects from './effects';
import { createModel } from '@/.xylib';

const initState = {
  roomId: '', //创建的房间名
  joinParams: {}, //进入聊天室前的鉴权信息
  onLineUserList: [], //连线人员列表
  audioFlowParams: [],
  videoFlowParams: [],
};

export default createModel({
  name: 'videoCall',
  state: initState,
  reducers,
  effects,
});
