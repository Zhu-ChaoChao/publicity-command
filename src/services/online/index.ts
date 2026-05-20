import request from '@/services/request';
import { IRtcAuth } from './declaration';
import { apiPublicPath } from '../config';

/**
 * 用户被呼叫记录
 * @param params
 * @returns
 */
export function record(params) {
  return request.post(`/data/connection/record`, params);
}

/**
 * 阿里webrtc鉴权
 * @param params
 * @returns
 */
export function getRtcAuth(params: IRtcAuth) {
  return request.post(`${apiPublicPath}/reporter/auth`, params);
}

/**
 * 获取人员列表
 * @param params
 * @returns
 */
export function getStaffs(params) {
  return request.post(`/data/connection/staffs`, params);
}

/**
 *
 * @param params 获取志愿者队伍
 * @returns
 */
export function queryTeams(params) {
  return request.post(`/data/connection/queryTeams`, params);
}

// 创建房间
export const getCreateRoom = (params) => request.post(`${apiPublicPath}/reporter/create`, params);

// 获取人员列表
export const getGuestList = (params) => request.post('/m/web/admin', params);

// 连麦
export const roomCall = (params) => request.post('/reporter/connect-push', params);

// 获取频道鉴权令牌参数
// export const getRTCAuthInfo = (params) => request.post('/reporter/reporter/auth', params);

// 获取房间信息
export const getRoomInfo = (params) => request.post(`${apiPublicPath}/reporter/getInfo`, params);

// 关闭房间
export const closeRoom = (params) => request.post(`${apiPublicPath}/reporter/closeRoom`, params);

// 加入人员
export const roomConnection = (params) => request.post('/content-cms/live/room/connection', params);

// 主动挂断电话
export const roomHangUp = (params) => request.post('/reporter/hang-up', params);

// 邀请人员进行语音通话（支持批量）
export function callCultureUser(params) {
  return request.post(`${apiPublicPath}/reporter/connect/user`, params);
}
//获取手机应用id
export function getAppId(params) {
  return request.post(`${apiPublicPath}/reporter/user/tenant/app-id`, params);
}
// 根据受邀人员获取待接听语音来电
export function getUserRoom(params) {
  return request.post(`${apiPublicPath}/reporter/voice`, params);
}

// 受邀人员PC端挂断
export function cmsRefuse(params) {
  return request.post(`${apiPublicPath}/reporter/culture/hang-up`, params);
}

// 受邀人员拒绝语音会议
export function cmsReject(params) {
  return request.post(`${apiPublicPath}/reporter/connect/reject`, params);
}
/*
 * 记者列表
 */
//记者列表
export const getReporterList = (params) =>
  request.post(`${apiPublicPath}/reporter/getReportList`, params);
//获取在线并且空闲或待采访的记者
export const getOnlineReport = (params) =>
  request.post(`${apiPublicPath}/command/reporter/getOnlineReport`, params);
//记者数据总览
export const getReporterNumber = (params) =>
  request.post(`${apiPublicPath}/command/reporter/onLineNumber`, params);
/*
 * 采访安排
 */
//采访安排-列表
export const interviewPage = (params) =>
  request.post(`${apiPublicPath}/command/interview/page`, params);

//采访安排-详情
export const interviewDetail = (params) =>
  request.post(`${apiPublicPath}/interview/manager/task/detail`, params);

// 地图-选题详情
export const topicsInfo = (params) =>
  request.post(`${apiPublicPath}/command/reporter/topicsInfo`, params);

// 地图-记者详情
export const reporterDetail = (params) =>
  request.post(`${apiPublicPath}/command/reporter/reporterDetail`, params);
// 记者详情
export const reporterInfo = (params) =>
  request.post(`${apiPublicPath}/reporter/reporterDetail`, params);
//策划任务列表
export const getTasks = (params) => request.post(`${apiPublicPath}/subject/getTasks`, params);
//策划任务详情
export const getTaskDetail = (params) =>
  request.post(`${apiPublicPath}/subject/taskDetail`, params);
// 地图-数据统计
export const getReportStatics = () =>
  request.post(`${apiPublicPath}/command/reporter/getReportStatics`);

// 车辆列表-车辆状态
export const vehicleStatus = () => request.get(`${apiPublicPath}/command/vehicleStatus`);

// 车辆列表-车辆列表
export const vehicleListsPage = (params) =>
  request.post(`${apiPublicPath}/command/vehicleLists/page`, params);

// 稿件动态-稿件状态
export const manuStatics = () => request.post(`${apiPublicPath}/command/manu/statics`);

// 稿件动态-稿件列表
export const manuPage = (params) => request.post(`${apiPublicPath}/command/manu/page`, params);

// 稿件动态-稿件详情
export const manuDetail = (params) => request.post(`${apiPublicPath}/command/manu/detail`, params);

//附件下载
export const downloadAttach = (params) =>
  request.post(`${apiPublicPath}/command/manu/detail`, params);
