import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';

import { ConfigProviderProps } from 'antd/lib/config-provider';
import { RematchStore } from '@rematch/core';
import { IRenderRouterOptions } from '@xylib/components/RouterRender/declaration';

import { ConfigProvider, Spin } from 'antd';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { ConfigProvider as XinyiConfigProvider } from 'cloud-xinyi';
import { RouterRender } from '@xylib';
import HiddenComponent from '../components/HiddenComponent';
import { Provider } from 'react-redux';

import zhCN from 'antd/es/locale/zh_CN';
import app from '@xylib/module/app/app';
import useInitialState from '@xylib/hooks/useInitialState';
import useAccess from '@xylib/hooks/useAccess';

type ICreateAppConfig = {
  /** 路由 */
  history?: {
    /**
     * @description 路由类型
     * @default 'history'
     */
    type?: 'history' | 'hash';
    /** 路由 basename */
    basename?: string;
  };
  /** 路由配置 */
  routerConfig?: XyLib.IRouterConfig[];
  /** layout 布局组件，layout 路由会通过 children 的形式传递给该组件 */
  layout?: React.FC<any> | React.Component<any, any, any>;
  /** layout 路由配置 */
  layoutRouterConfig?: XyLib.IRouterConfig[];
  /**
   * @description layout 路由默认添加第一个有权限路由的重定向
   * @default true
   */
  layoutRouterAddFirstRedirect?: boolean;
  /** rematch store */
  store?: RematchStore;
  /** cloud-xinyi 全局配置 */
  cloudXinyiConfig?: Parameters<typeof XinyiConfigProvider>[0];
  /** antd 全局配置 */
  antdConfig?: ConfigProviderProps;
} & Pick<IRenderRouterOptions, 'documentTitle'>;

const initSpinStyle: React.CSSProperties = {
  width: '100vw',
  height: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const loadingDom: React.ReactElement = (
  <div style={initSpinStyle}>
    <Spin />
  </div>
);

const rootDom = document.getElementById('root');

const App: React.FC<ICreateAppConfig> = (props) => {
  const initialState = useInitialState();
  const { setState: setAccessState } = useAccess();
  const {
    routerConfig,
    layout,
    layoutRouterConfig,
    store,
    history,
    cloudXinyiConfig,
    antdConfig,
    layoutRouterAddFirstRedirect,
    documentTitle,
  } = props;
  const [loading, setLoading] = useState(Boolean(app.defineInitState));

  useEffect(() => {
    (async () => {
      const initState = await app?.defineInitState?.();
      initialState.setState(initState);
      const accessState = app?.defineAccess?.(initState);
      setAccessState(accessState);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading) {
      // 初始化完成后，当数据再次发生改变时，重新定义权限
      const { setState, ...initState } = initialState || {};
      const accessState = app?.defineAccess?.(initState);
      setAccessState(accessState);
    }
  }, [initialState]);

  if (loading) {
    return loadingDom;
  }

  const routeList = (
    <>
      <HiddenComponent />
      <RouterRender
        routerConfig={routerConfig}
        layout={layout}
        layoutRouterConfig={layoutRouterConfig}
        layoutRouterAddFirstRedirect={layoutRouterAddFirstRedirect}
        documentTitle={documentTitle}
      />
    </>
  );

  const router =
    history?.type === 'hash' ? (
      <HashRouter basename={history?.basename}>{routeList}</HashRouter>
    ) : (
      <BrowserRouter basename={history?.basename}>{routeList}</BrowserRouter>
    );

  const content = store ? <Provider store={store}>{router}</Provider> : router;

  return (
    <ConfigProvider locale={zhCN} {...(antdConfig || {})}>
      {XinyiConfigProvider ? (
        <XinyiConfigProvider {...(cloudXinyiConfig || {})}>{content}</XinyiConfigProvider>
      ) : (
        content
      )}
    </ConfigProvider>
  );
};

App.defaultProps = {
  routerConfig: [],
  layoutRouterConfig: [],
  layoutRouterAddFirstRedirect: true,
  documentTitle: true,
};

function createApp(config: ICreateAppConfig) {
  ReactDOM.render(<App {...config} />, rootDom);
}

export default createApp;
