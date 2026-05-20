import moment from 'moment';
// import axios from 'axios';
import axios from '@/services/request';
import OSS from 'ali-oss';
import { message } from 'antd';

import React, { useCallback, useRef, useEffect } from 'react';

export const beforeTime = (day) => {
  let time = new Date(),
    beforeDay = new Date().getTime() - day * 24 * 60 * 60 * 1000;
  let now = moment(time).format('YYYY-MM-DD');
  let before = moment(beforeDay).format('YYYY-MM-DD');
  return {
    now,
    before,
  };
};

/**
 * @description oss上传方法
 * @param {file} param.file 上传的文件
 * @param {string} param.fileName 上传的文件名，默认随机生成
 * @param {number} param.fileType 文件类型，1图片
 * @param {function} param.progress 上传进度监听方法
 */
export const ossUploadFile = async ({ file, fileName, fileType, progress }) => {
  const res = await axios.post('/upload/sts/authorize', {
    fileType,
  });
  const {
    // data: { code, data },
    code,
    data,
  } = res;

  if (code !== 0) {
    return false;
  }
  const client = new OSS({
    accessKeyId: data.accessKeyId,
    accessKeySecret: data.accessKeySecret,
    bucket: data.bucket,
    region: data.region,
    stsToken: data.securityToken,
    securityToken: data.securityToken,
    dir: data.dir,
  });
  const host = data.host;
  const cdnDomain = data.cdnDomain;
  const fileExt = file.name.substr(file.name.lastIndexOf('.') + 1);
  const randName = (new Date().getTime() * 10000 + Math.floor(Math.random() * 10000)).toString(32);
  const newFilename = fileName ? fileName : `${randName}.${fileExt}`;
  const uploadRes = await client.multipartUpload(`${data.dir}${newFilename}`, file, {
    progress(percentage, cpt) {
      progress && progress(percentage, cpt);
    },
  });

  const excelUrl = uploadRes.res.requestUrls[0].split('?')[0];
  return new Promise((resolve) => {
    resolve({
      url: excelUrl,
      name: newFilename,
      uploadData: uploadRes,
      cdnDomain,
    });
  });
};

// 上传
export const uploadRequest = async (file, fileType) => {
  const res = await ossUploadFile({
    file,
    fileType: fileType || 1,
  });
  const { uploadData, cdnDomain } = res;
  const url = cdnDomain + uploadData.name;
  return new Promise((resolve) =>
    resolve({
      url,
    }),
  );
};

export function useThrottle(fn, delay, dep = []) {
  const { current } = useRef({ fn, timer: null });
  useEffect(
    function () {
      current.fn = fn;
    },
    [fn],
  );

  return useCallback(function f(...args) {
    if (!current.timer) {
      current.timer = setTimeout(() => {
        delete current.timer;
      }, delay);
      current.fn.call(this, ...args);
    }
  }, dep);
}

/**
 * 文件链接转文件流下载--主要针对pdf 解决谷歌浏览器a标签下载pdf直接打开的问题
 * @param url  ：文件链接
 * @param fileName  ：文件名;
 * @param type  ：文件类型;
 */
export function fileLinkToStreamDownload(url, fileName = '', type = '') {
  const _fileName = fileName || url.replace(/(.*\/)*([^.]+).*/gi, '$2');
  const _type = type || url.split('.').pop().toLowerCase();

  // let reg = /^([hH][tT]{2}[pP]:\/\/|[hH][tT]{2}[pP][sS]:\/\/)(([A-Za-z0-9-~]+).)+([A-Za-z0-9-~\/])+$/;
  // if (!reg.test(url)) {
  //   // throw new Error('传入参数不合法,不是标准的文件链接');
  //
  // } else {
  //
  const _url = url.replace('https:', '').replace('http:', '');

  let xhr = new XMLHttpRequest();
  xhr.open('get', _url, true);
  xhr.setRequestHeader('Content-Type', `application/${type}`);
  xhr.responseType = 'blob';
  xhr.onload = function () {
    if (this.status === 200) {
      //接受二进制文件流
      let blob = this.response;
      downloadExportFile(blob, _fileName, _type);
    }
  };
  xhr.send();
  // }
}

/**
 *下载导出文件
 * @param blob  ：返回数据的blob对象或链接
 * @param tagFileName  ：下载后文件名标记
 * @param fileType  ：文件类 word(docx) excel(xlsx) ppt等
 */
function downloadExportFile(blob, tagFileName, fileType) {
  let downloadElement = document.createElement('a');
  let href = blob;
  if (typeof blob == 'string') {
    downloadElement.target = '_blank';
  } else {
    href = window.URL.createObjectURL(blob); //创建下载的链接
  }
  downloadElement.href = href;
  // downloadElement.download = `${
  //   tagFileName + moment(new Date().getTime()).format('YYYYMMDDhhmmss')
  // }.${fileType}`; //下载后文件名
  downloadElement.download = `${tagFileName}.${fileType}`; //下载后文件名
  document.body.appendChild(downloadElement);
  downloadElement.click(); //点击下载
  document.body.removeChild(downloadElement); //下载完成移除元素
  if (typeof blob != 'string') {
    window.URL.revokeObjectURL(href); //释放掉blob对象
  }
}

export function downloadExport(res, name) {
  message.success('正在导出，请稍候。');
  let binaryData = [];
  binaryData.push(res);
  let a = document.createElement('a');
  let url = window.URL.createObjectURL(
    new Blob(binaryData, { type: 'application/vnd.ms-excel;charset=UTF-8' }),
  );
  a.href = url;
  // a.download = `${name}.xlsx`;
  a.download = '';
  a.target = '_blank';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

/**
 * @description 根据某个值获取数组对象的信息
 */
export const getListItemInfo = ({ list, value, key = 'value' }) => {
  const index = list.findIndex((item) => item[key] === value);
  if (index === -1) {
    return {};
  }
  return list[index];
};

/**
 * @description 阿里webrtc加入房间信息
 */
export const formatAuthInfo = (info) => {
  const authInfo = {
    userid: info.userId, // 用户ID，只能由数字、字母、下划线组成
    channel: info.roomId, // 频道
    appid: info.appId, // 应用ID
    nonce: info.nonce, // 随机码
    timestamp: info.timestamp, // 时间戳
    gslb: info.gslb[0], // gslb服务地址
    token: info.token,
  };
  return authInfo;
};

/**
 * @description 阿里webrtc加入房间信息
 */
export const formatAuthInfo2 = (info, userName) => {
  const authInfo = {
    appId: info.appId, // 应用ID
    channel: info.roomId, // 频道
    token: info.token,
    uid: info.userId, // 用户ID，只能由数字、字母、下划线组成
    nonce: info.nonce, // 随机码
    timestamp: info.timestamp, // 时间戳
    gslb: info.gslb, // gslb服务地址
    userName,
  };
  return authInfo;
};

/*
 * @param  time 时间区间
 */
export function renderTime(time1, time2) {
  return `${moment(time1).format('YYYY/MM/DD')} - ${moment(time2).format('YYYY/MM/DD')}`;
}
