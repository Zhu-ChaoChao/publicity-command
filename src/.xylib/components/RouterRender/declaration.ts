import { IAccessState } from '@xylib/hooks/useAccess';

export type IRenderRouterOptions = {
  /** 权限信息 */
  accessInfo?: IAccessState;
  /** 自动添加重定向路由 */
  unshiftRedirectRoute?: boolean;
  /** 文档 title */
  documentTitle?: boolean | ((title: string) => string);
};
