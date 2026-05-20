import request from '@/services/request';
import { apiPublicPath } from '../config';

/**
 * @description 获取当前用户信息
 */
export function getCurrentUserInfo() {
  return request.get<GlobalAPI.ICurrentUser>(`${apiPublicPath}/pub/currentUser`);
}

/**
 * @description oss 上传认证信息
 */
export function ossAuthorize() {
  return request.post<GlobalAPI.IOSSAuthorize>('/upload/sts/authorize');
}
