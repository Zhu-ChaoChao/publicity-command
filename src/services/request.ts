import axios, { AxiosRequestConfig } from 'axios';

import { message } from 'antd';
import globalInfo from '@/utils/GlobalInfo';

// 自定义请求
export const axiosInstance = axios.create({
  timeout: 30000,
});

//let token = sessionStorage.getItem('token');

axiosInstance.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === 'development') {
      // 开发阶段加上，固定全媒账号
      // config.headers['isdev'] = 1;
      //config.headers['devUserId'] = 'ae3ea12086a34545ace4877d3146bbba'; // 管理员
      // config.headers['devUserId'] = 'e805cfd5347c4397a713bba7a3d202c3'; // 花花
      // config.headers['devUserId'] = '81b4d01bef8149039d8c7aac3c0b353a'; // 邓剑
      //config.headers['devUserId'] = '5eca59b9817f4d89b43131c008bf6a11'; // 一页
    }
    if (config.url.startsWith('/planning')) {
      config.url = `${config.url}`;
    }
    // let token = localStorage.getItem('token');
    // let appID = localStorage.getItem('appID');
    // config.headers['token'] = token;
    // config.headers['App-ID'] = appID;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (response) => {
    if (response.data.code === 10010) {
      message.config({
        maxCount: 1,
      });
      let str = window.location.href;
      if (!str.includes('myhBigScreen')) {
        message.error('登录已过期，请重新登录');
        setTimeout(() => {
          if (process.env.NODE_ENV === 'production') {
            window.location.replace(globalInfo.loginPath);
          }
        }, 1000);
      }
    }

    return response.data;
  },
  (error) => {
    return Promise.reject(error.response);
  },
);

const request = <R = any>(url: string | AxiosRequestConfig, config: AxiosRequestConfig) => {
  if (typeof url === 'string') {
    return axiosInstance(url, config) as unknown as Promise<API.IGlobalResponse<R>>;
  }
  return axiosInstance(url) as unknown as Promise<API.IGlobalResponse<R>>;
};

request.post = function <R = any, T = API.IGlobalResponse<R>>(
  url: string,
  data?: Record<string, any>,
  config?: AxiosRequestConfig,
) {
  return axiosInstance.post<unknown, T>(url, data, config);
};

request.put = function <R = any, T = API.IGlobalResponse<R>>(
  url: string,
  data?: Record<string, any>,
  config?: AxiosRequestConfig,
) {
  return axiosInstance.put<unknown, T>(url, data, config);
};

request.delete = function <R = any, T = API.IGlobalResponse<R>>(
  url: string,
  data?: Record<string, any>,
  config?: AxiosRequestConfig,
) {
  return axiosInstance.delete<unknown, T>(url, { data, ...config });
};

request.get = function <R = any, T = API.IGlobalResponse<R>>(
  url: string,
  params?: Record<string, any>,
  config?: AxiosRequestConfig,
) {
  return axiosInstance.get<unknown, T>(url, { params, ...config });
};

//手动挂载两个方法
request.all = axios.all;
request.spread = axios.spread;
export default request;
