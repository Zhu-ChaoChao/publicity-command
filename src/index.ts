import { BaseRoleEnum } from '@/declaration/global/global-declaration';
import 'antd/lib/row/style';
import routerTree from '@/config/router/router-tree';
import routerConfig from '@/config/router/top.router';
import layoutRouterConfig from '@/config/router/layout-index.config';
import store from '@/store';
import './index.scss';

import { createApp } from '@xylib';
import api from '@/services';
import GlobalInfo from '@/utils/GlobalInfo';
import { useDispatch, useSelector } from '@/store';
import MainLayout from '@/components/MainLayout';

createApp({
  routerConfig,
  layout: MainLayout,
  layoutRouterConfig,
  store,
  antdConfig: {
    input: {
      autoComplete: 'off',
    },
  },
  history: {
    type: 'hash',
  },
});

export async function defineInitState() {
  const history = GlobalInfo.routerHistory;
  let currentUser: GlobalAPI.ICurrentUser = null;
  let currentMenuData = null;
  // if (history.location.pathname !== routerTree.login) {
  // 非登录页
  // currentMenuData = await getConfigTypeList(2);
  // }
  async function fetchUserInfo() {
    try {
      const res = await api.global.getCurrentUserInfo();
      return res.user;
    } catch (e) {}
    return undefined;
  }
  currentUser = await fetchUserInfo();

  return {
    currentUser,
    currentMenuData,
  };
}

export function defineAccess(initialState: any) {
  const { currentUser, currentMenuData } = initialState;

  // TODO：根据用户信息中的基础角色信息，初始化角色权限
  const access = {
    /** 超级管理员 */
    isAdmin: currentUser?.level === BaseRoleEnum.ADMIN,
    /** 市文明实践中心管理员 */
    isCityCenter: currentUser?.level === BaseRoleEnum.CITY_CENTER,
    /** 市直部门文明实践中心管理员 */
    isCityDeptCenter: currentUser?.level === BaseRoleEnum.CITY_DEPT_CENTER,
    /** 区县文明实践中心管理员 */
    isCountyCentre: currentUser?.level === BaseRoleEnum.COUNTY_CENTRE,
    /** 所管理员 */
    isInstitute: currentUser?.level === BaseRoleEnum.INSTITUTE,
    /** 站管理员 */
    isSite: currentUser?.level === BaseRoleEnum.SITE,
    /** 志愿队管理员 */
    isTeam: currentUser?.level === BaseRoleEnum.TEAM,
    isTop: currentUser?.top === 1,
  };
  GlobalInfo.access = access;
  GlobalInfo.currentUser = currentUser;
  GlobalInfo.currentMenuData = currentMenuData;

  return {
    ...access,
    menuCodes: currentUser?.permissionCodes,
  };
}
