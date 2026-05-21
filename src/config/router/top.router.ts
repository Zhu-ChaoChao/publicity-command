import IRouterConfig from '@/declaration/global/router-declaration';

import routerTree from './router-tree';

const topRouterConfig: IRouterConfig[] = [
  {
    path: routerTree.online.path,
    title: '指挥调度',
    exact: true,
    hideInMenu: true,

    component: () => import(/* webpackChunkName: "Online" */ '@/views/Online'),
  },
];

export default topRouterConfig;
