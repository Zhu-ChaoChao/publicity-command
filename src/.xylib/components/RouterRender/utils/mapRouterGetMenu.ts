import { IXyMenuDataItem } from '@xylib/hooks/useMenuData';
import { IAccessState } from '@xylib/hooks/useAccess';
import hasAccess, { hasCodeAccess, splitRouteByAccessFun } from './hasAccess';

type IRouterConfigList = XyLib.IRouterConfig[];

/**
 * @description 遍历路由配置生成菜单
 * @param routerData 路由配置
 * @param options 其他一些选项
 */
function mapRouterGetMenu(
  routerData: IRouterConfigList,
  options: {
    /** 应用权限 */
    accessInfo?: IAccessState;
    useConfig?: boolean;
  },
): IXyMenuDataItem[] {
  const { accessInfo, useConfig = true } = options;

  function routerToMenu(
    data: XyLib.IRouterConfig,
    children?: IXyMenuDataItem[],
  ): IXyMenuDataItem[] {
    const { path, title, icon } = data;
    if (path instanceof Array) {
      return path.map((pathItem, pathIndex) => ({
        path: pathItem,
        title: title instanceof Array ? title[pathIndex] || title[0] : title,
        icon,
        children: children || [],
      }));
    }
    return [
      {
        path,
        title: title instanceof Array ? title[0] : title,
        icon,
        children: children || [],
      },
    ];
  }

  const list = routerData
    .map((router) => {
      if (!router.path || !router.title || (router.hideInMenu && useConfig)) {
        return null;
      }
      const accessFlag =
        hasAccess(router.access, accessInfo) && hasCodeAccess(router.code, accessInfo);
      if (!accessFlag && useConfig) {
        return null;
      }
      let children: IXyMenuDataItem[] = null;
      if (router.children?.length && (!router.hideChildrenInMenu || !useConfig)) {
        children = mapRouterGetMenu(router.children, {
          accessInfo: options?.accessInfo,
          useConfig,
        });
      }
      if (typeof router.accessFunc === 'function' && accessFlag) {
        const splitRoute = splitRouteByAccessFun(router, accessInfo);
        if (splitRoute.access) {
          return routerToMenu(splitRoute.access, children);
        }
      }
      return routerToMenu(router, children);
    })
    .filter(Boolean);

  return list?.length ? list.reduce((a, b) => a.concat(b)) : [];
}

export default mapRouterGetMenu;
