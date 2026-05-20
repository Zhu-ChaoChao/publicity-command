const reducers = {
  /**
   * @description 保存房间id
   */
  setRoomId(state, payload) {
    state.roomId = payload;
    return state;
  },
  /**
   * @description 进入聊天室前的鉴权信息
   */
  setJoinParams(state, payload) {
    state.joinParams = payload;
    return state;
  },
  setAudioFlowParams(state, payload) {
    state.audioFlowParams = payload;
    return state;
  },
  setVideoFlowParams(state, payload) {
    state.videoFlowParams = payload;
    return state;
  },
  /**
   * @description 连线人员列表
   */
  setOnLineUserList(state, payload) {
    switch (payload.type) {
      case 'CONNECT_USER':
        //加入新人员时处理新人员数据
        let userList = [];
        payload.data.data.map((item) => {
          userList.push({
            ...item,
            audio: true,
            entered: false,
            joined: false,
            name: item.name,
            userId: item.userId,
            userSourceId: item.userSourceId,
            video: false,
            dialledTimeout: new Date().getTime(),
            isInvitation: payload.data.isInvitation ? true : false,
          });
        });
        //去重
        const onLineReporter = Object.values(
          [...state.onLineUserList, ...userList].reduce((acc, cur) => {
            acc[cur.userId] = cur;
            return acc;
          }, {}),
        );
        state.onLineUserList = onLineReporter;
        return state;
      case 'RESET_ALL':
        let resetList = payload.data.data.map((item) => ({
          ...item,
          isInvitation: payload.data.isInvitation ? true : false,
        }));
        state.onLineUserList = resetList;
        return state;
      case 'CLEAR_ALL':
        state.onLineUserList = payload.data.data;
        return state;
      default:
        break;
    }
  },
};
export default reducers;
