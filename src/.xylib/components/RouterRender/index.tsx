import React, { useEffect, useMemo } from 'react';

import { IRenderRouterOptions } from '@xylib/components/RouterRender/declaration';

import { Route, Switch } from 'react-router-dom';
import renderRoute from './utils/renderRoute';
import mapRouterGetMenu from './utils/mapRouterGetMenu';

import useMenuData from '@xylib/hooks/useMenuData';
import useAccess from '@xylib/hooks/useAccess';

type IRouterConfigList = XyLib.IRouterConfig[];

type IProps = {
  /** 路由配置 */
  routerConfig: IRouterConfigList;
  /** layout 布局组件，layout 路由会通过 children 的形式传递给该组件 */
  layout?: React.FC<any> | React.Component<any, any, any>;
  /** layout 路由配置 */
  layoutRouterConfig?: XyLib.IRouterConfig[];
  /** layout 路由默认添加第一个有权限路由的重定向 */
  layoutRouterAddFirstRedirect?: boolean;
} & Pick<IRenderRouterOptions, 'documentTitle'>;

const RouterRender: React.FC<IProps> = (props) => {
  const {
    routerConfig,
    layout: MainLayout,
    layoutRouterConfig,
    layoutRouterAddFirstRedirect,
    documentTitle,
  } = props;
  const { setState } = useMenuData((model) => [model.setState]);
  const accessInfo = useAccess();

  // 根据路由配置生成菜单数据
  useEffect(() => {
    const menuData = mapRouterGetMenu(routerConfig, {
      accessInfo,
    });
    const layoutMenuData = mapRouterGetMenu(layoutRouterConfig, {
      accessInfo,
    });
    const routeData = mapRouterGetMenu(routerConfig, {
      accessInfo,
      useConfig: false,
    });
    const layoutRouteData = mapRouterGetMenu(layoutRouterConfig, {
      accessInfo,
      useConfig: false,
    });
    setState({
      menuData: menuData.concat(layoutMenuData),
      routeData: routeData.concat(layoutRouteData),
    });
  }, [routerConfig, layoutRouterConfig, accessInfo]);

  const layoutRouterNode = useMemo(() => {
    if (!layoutRouterConfig.length) {
      return null;
    }
    return (
      <Switch>
        {/* @ts-ignore */}
        {renderRoute(layoutRouterConfig || [], {
          accessInfo,
          unshiftRedirectRoute: layoutRouterAddFirstRedirect,
          documentTitle,
        })}
      </Switch>
    );
  }, [layoutRouterConfig, accessInfo, documentTitle]);

  return useMemo(
    () => (
      // @ts-ignore
      <Switch>
        {renderRoute(routerConfig, {
          accessInfo,
          documentTitle,
        })}
        <Route
          path="/"
          render={(props) => (
            // @ts-ignore
            <MainLayout {...props}>{layoutRouterNode}</MainLayout>
          )}
        />
      </Switch>
    ),
    [routerConfig, accessInfo, layoutRouterNode, documentTitle],
  );
};

RouterRender.defaultProps = {
  documentTitle: true,
};

export default RouterRender;
