import reducers from './reducers';
import effects from './effects';
import { createModel } from '@/.xylib';

const initState = {
  roomId: '',
  joinParams: {},
  onLineUserList: [],
  audioFlowParams: [],
  videoFlowParams: [],
};

export default createModel({
  name: 'videoCall',
  state: initState,
  reducers,
  effects,
});
