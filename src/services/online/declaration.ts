export interface IRtcAuth {
  /** 是否是主持人，0:否，1：是 */
  identity: number;
  /** 用户id */
  userId: string;
  /**房间号 */
  roomId: string;
}
