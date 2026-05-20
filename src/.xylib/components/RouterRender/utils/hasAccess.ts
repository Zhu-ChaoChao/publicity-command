import { IAccessState } from '@xylib/hooks/useAccess';
import { defineAccessCodeKeyName } from '@xylib/config';

/**
 * @description 判断当前配置是否有权限
 * @param currentAccess 当前路由配置的权限配置
 * @param accessInfo 应用权限
 */
export default function hasAccess(
  currentAccess: string | string[] | undefined,
  accessInfo: IAccessState,
): boolean {
  if (!currentAccess) {
    // 当前项未配置 --- 有权限
    return true;
  }
  if (typeof currentAccess === 'string') {
    // 当前项为字符串且权限信息中为 false --- 无权限
    return Boolean(accessInfo?.[currentAccess]);
  }
  let hasAccess = false;
  if (currentAccess instanceof Array) {
    // 当前项为数组且权限信息中至少有一项为 true --- 有权限
    currentAccess.forEach((accessItem) => {
      if (accessInfo?.[accessItem]) {
        hasAccess = true;
      }
    });
  }
  return hasAccess;
}

/**
 * @description 判断当前 code 是否有权限
 * @param currentCode 当前 code
 * @param accessInfo 应用权限
 */
export function hasCodeAccess(currentCode: string | undefined, accessInfo: IAccessState) {
  const codes = accessInfo?.[defineAccessCodeKeyName.menu];
  if (!currentCode) {
    // 当前项未配置 code --- 有权限
    return true;
  }
  if (!codes?.length) {
    // 未配置权限 code 列表 --- 无权限
    return false;
  }
  return codes.includes(currentCode);
}

/**
 * @description 拆分有权限路由和无权限路由（当 path 为数组且存在自定义权限验证函数时）
 * @param info 路由配置信息
 * @param accessInfo 应用权限
 */
export function splitRouteByAccessFun(info: XyLib.IRouterConfig, accessInfo: IAccessState) {
  const { path, title, accessFunc } = info;
  let infoPath: string[] = path instanceof Array ? path : [path],
    infoTitle: string[] = title instanceof Array ? title : [title];
  let access: ReturnType<typeof initRoute> = null,
    noAccess: ReturnType<typeof initRoute> = null;

  // 初始权限
  const initRoute: () => XyLib.IRouterConfig & { path: string[]; title: string[] } = () => ({
    ...info,
    path: [],
    title: [],
  });

  infoPath.forEach((pathItem, index) => {
    const accessFlag = accessFunc({ path: pathItem, accessInfo });
    if (accessFlag) {
      // 有权限
      if (!access) {
        access = initRoute();
      }
      access.path.push(pathItem);
      access.title.push(infoTitle[index] || infoTitle[0]);
    } else {
      // 无权限
      if (!noAccess) {
        noAccess = initRoute();
      }
      noAccess.path.push(pathItem);
      noAccess.title.push(infoTitle[index] || infoTitle[0]);
    }
  });

  return {
    access,
    noAccess,
  };
}
