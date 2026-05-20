import React from 'react';

import type { RouteComponentProps } from 'react-router';
import { IAccessState } from '@xylib/hooks/useAccess';
import Exception403 from '../components/Exception403';

import { Redirect, Route } from 'react-router-dom';
import lazyLoad from './lazyLoad';
import hasAccess, { hasCodeAccess, splitRouteByAccessFun } from './hasAccess';
import { IRenderRouterOptions } from '@xylib/components/RouterRender/declaration';

type IRouterConfigList = XyLib.IRouterConfig[];

function renderItem(params: {
  current: XyLib.IRouterConfig;
  accessFlag: boolean;
  currentIndex: number;
  parentInfo: XyLib.IRouterConfig;
  setDocumentTitle: (title: string) => void;
}) {
  const { current, accessFlag, currentIndex, parentInfo, setDocumentTitle } = params;
  const noPathKey = parentInfo ? `${parentInfo.path}-${currentIndex}` : currentIndex;
  if (current.redirect) {
    if (!accessFlag) {
      // 无当前重定向路由权限
      return null;
    }
    return (
      // @ts-ignore 重定向路由
      <Redirect {...current.props} key={noPathKey} />
    );
  }
  const { component: itemComponent } = current;
  if (!itemComponent) {
    // 无路由组件
    return null;
  }
  const isLazy = [true, undefined].includes(current.lazy);
  const { path: itemPath, title: itemTitle } = current;
  if (itemPath) {
    if (!accessFlag) {
      return (
        <Route
          path={itemPath}
          exact={current.exact}
          component={Exception403}
          key={itemPath instanceof Array ? itemPath[0] : itemPath}
        />
      );
    }

    const lazyComponent = (routerProps: RouteComponentProps) => {
      if (typeof itemTitle === 'string') {
        setDocumentTitle(itemTitle);
      }
      if (itemPath instanceof Array && itemTitle instanceof Array) {
        const { pathname } = routerProps.location;
        const index = itemPath.findIndex((pathItem) => pathItem === pathname);
        setDocumentTitle(itemTitle[index] ?? itemTitle[0]);
      }
      return lazyLoad(itemComponent, {
        props: {
          ...routerProps,
          ...current.componentProps,
        },
      });
    };

    return (
      <Route
        path={itemPath}
        exact={current.exact}
        // @ts-ignore
        component={isLazy ? lazyComponent : itemComponent}
        key={itemPath instanceof Array ? itemPath[0] : itemPath}
        {...current.props}
      />
    );
  }
  if (itemPath === undefined && itemComponent) {
    return (
      <Route
        path="*"
        // @ts-ignore
        component={
          isLazy
            ? (routerProps: RouteComponentProps) => {
                if (itemTitle) {
                  setDocumentTitle(itemTitle as string);
                }
                return lazyLoad(itemComponent, {
                  props: {
                    ...routerProps,
                    ...current.props,
                  },
                });
              }
            : itemComponent
        }
        key={noPathKey}
      />
    );
  }
  return null;
}

function renderRoute(config: XyLib.IRouterConfig[], options: IRenderRouterOptions) {
  const { accessInfo, unshiftRedirectRoute, documentTitle } = options;

  function setDocumentTitle(title: string) {
    if (!documentTitle) {
      return;
    }
    let resultTitle = title;
    if (typeof documentTitle === 'function') {
      resultTitle = documentTitle(title);
    }
    document.title = resultTitle;
  }

  const returnList: React.ReactElement[] = [];
  let firstAccessRouteConfig: XyLib.IRouterConfig = null;

  function addList(params: Parameters<typeof renderItem>[0]) {
    returnList.push(renderItem(params));
    if (!unshiftRedirectRoute || firstAccessRouteConfig || !params.accessFlag) {
      return;
    }
    const currentRouteConfig = params.current;
    if (!currentRouteConfig.path || !currentRouteConfig.component) {
      return;
    }
    firstAccessRouteConfig = currentRouteConfig;
  }

  function mapData(
    data: IRouterConfigList,
    options: {
      parentAccessFlag?: boolean;
      parentInfo?: XyLib.IRouterConfig;
    } = {},
  ) {
    const { parentAccessFlag = true, parentInfo } = options;
    if (data?.length > 0) {
      data.forEach((item, index) => {
        const accessFlag =
          hasAccess(item?.access, accessInfo) &&
          hasCodeAccess(item?.code, accessInfo) &&
          parentAccessFlag;
        if (typeof item.accessFunc === 'function' && accessFlag) {
          // 权限验证为自定义函数时，且符合普通权限时
          const splitRoute = splitRouteByAccessFun(item, accessInfo);
          if (splitRoute.access) {
            addList({
              current: splitRoute.access,
              accessFlag: parentAccessFlag,
              currentIndex: index,
              parentInfo,
              setDocumentTitle,
            });
          }
          if (splitRoute.noAccess) {
            addList({
              current: splitRoute.noAccess,
              accessFlag: false,
              currentIndex: index,
              parentInfo,
              setDocumentTitle,
            });
          }
          const itemChildren = item.children;
          if (itemChildren?.length > 0) {
            mapData(itemChildren, {
              parentAccessFlag: !!splitRoute.access,
              parentInfo: item,
            });
          }
        } else {
          // 普通权限校验
          addList({
            current: item,
            accessFlag: accessFlag,
            currentIndex: index,
            parentInfo,
            setDocumentTitle,
          });
          const itemChildren = item.children;
          if (itemChildren?.length > 0) {
            mapData(itemChildren, {
              parentAccessFlag: accessFlag,
              parentInfo: item,
            });
          }
        }
        return;
      });
    }
  }

  mapData(config);

  if (unshiftRedirectRoute && firstAccessRouteConfig) {
    const firstAccessPath = firstAccessRouteConfig.path;
    returnList.unshift(
      renderItem({
        current: {
          redirect: true,
          props: {
            exact: true,
            from: '/',
            to: firstAccessPath instanceof Array ? firstAccessPath[0] : firstAccessPath,
          },
        },
        accessFlag: true,
        currentIndex: -1,
        parentInfo: null,
        setDocumentTitle,
      }),
    );
  }

  return returnList;
}

export default renderRoute;
