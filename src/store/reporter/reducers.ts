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
  /**
   * @description 记者列表
   */
  setReporterList(state, payload) {
    state.reporterList = payload;
    return state;
  },
};
export default reducers;
