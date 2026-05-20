declare namespace API {
  type IGlobalResponse<D = any> = {
    /** 接口响应状态 */
    code: number;
    /** 响应数据 */
    data: D;
    /** 接口响应信息 */
    message: string;
  } & Record<string, any>;
}
