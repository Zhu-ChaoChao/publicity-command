import IRouterConfig from '@/declaration/global/router-declaration';
import routerTree from './router-tree';

const layoutCockpitRouterConfig: IRouterConfig = {
  path: routerTree.online.path,
  title: '指挥调度',
  component: () => import(/* webpackChunkName: "cockpitOnline" */ '@/views/Online'),
};

export default layoutCockpitRouterConfig;
