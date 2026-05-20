declare namespace GlobalAPI {
  /**
   * @description 当前用户信息
   */
  type ICurrentUser = {
    /** 用户 id */
    id: number;
    /** 头像 */
    headIcon: string;
    /** 是否需要更新密码 */
    isUpdatePassword: 0 | 1;
  } & Record<string, any>;

  /**
   * @description oss 认证信息
   */
  type IOSSAuthorize = {
    accessKeyId: string;
    accessKeySecret: string;
    bucket: string;
    dir: string;
    region: string;
    securityToken: string;
    cdnDomain: string;
  };
}
