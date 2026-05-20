import { defineAccess } from '@/index';

export type IRouterConfigAccess = keyof Omit<
  ReturnType<typeof defineAccess>,
  'menuCodes' | 'fnCodes'
>;

type IRouterConfig = Omit<XyLib.IRouterConfig, 'access' | 'children'> & {
  access?: IRouterConfigAccess | IRouterConfigAccess[];
  children?: IRouterConfig[];
};

export default IRouterConfig;
