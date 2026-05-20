import { createBrowserHistory, createHashHistory } from 'history';
import { defineAccess } from '@/index';
import routerTree from '@/config/router/router-tree';

type IAccess = Omit<ReturnType<typeof defineAccess>, 'menuCodes' | 'fnCodes'>;

const storageAppIdKey = 'appId';

class GlobalInfo {
  // 应用 id
  private static _appId: string;
  // 角色
  private static _access: IAccess;
  // 用户信息
  private static _currentUser: GlobalAPI.ICurrentUser;

  //租户是否可上报活动
  private static _reportSwitch: string;

  //租户所属顶级租户是都是一层租户
  private static _topLevel: number;

  //租户所属返回的 平台类型
  private static _currentMenuData: object;

  static set appId(value: string) {
    this._appId = value;
    localStorage.setItem(storageAppIdKey, value);
  }

  static get appId() {
    this._appId = localStorage.getItem(storageAppIdKey);
    return this._appId;
  }

  static get routerHistory() {
    return createHashHistory();
  }

  static get loginPath() {
    let appID = localStorage.getItem('appID');
    //return `/statics/civilization-practice/index.html#${routerTree.login}?appId=${this.appId}`;
    return `/statics/civilization-practice/index.html#${routerTree.login}?appId=${appID}`;
  }

  static set access(value: IAccess) {
    this._access = value;
  }

  static get access() {
    return this._access;
  }

  static get currentUser() {
    return this._currentUser;
  }

  static set currentUser(value: GlobalAPI.ICurrentUser) {
    this._currentUser = value;
  }

  static get currentMenuData() {
    return this._currentMenuData;
  }

  static set currentMenuData(value) {
    this._currentMenuData = value;
  }

  static set reportSwitch(value: string) {
    this._reportSwitch = value;
    localStorage.setItem('reportSwitch', value);
  }

  static set topLevel(value: number) {
    this._topLevel = value;
    localStorage.setItem('topLevel', value.toString());
  }
  static get reportSwitch() {
    return this._reportSwitch;
  }

  static get topLevel() {
    return this._topLevel;
  }
}

export default GlobalInfo;
