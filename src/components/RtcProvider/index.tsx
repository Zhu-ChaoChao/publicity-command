import React, { useEffect, useRef, useContext, createContext, useState } from 'react';
import { useSelector, useDispatch } from '@/store';
import 'aliyun-webrtc-sdk';
import DingRTC from 'dingrtc';
import { message } from 'antd';
import websocket from './websocket';
import api from '@/services';

type RtcContextValue = {
  setSocket?: (socket: any) => void;
  setWebrtc?: (webrtc: any) => void;
  webrtc: any;
  socket: any;
  initSocket: (() => void) | null;
};

export const RtcContext = createContext<RtcContextValue>({
  setSocket: () => {},
  setWebrtc: () => {},
  webrtc: {},
  socket: {},
  initSocket: null,
});

type IRtcProviderInstance = {
  (props?: { children: React.ReactNode }): void;
  dispose?: () => void;
};

const RtcProvider = (props, ref) => {
  const { children } = props;
  const { roomId, joinParams, onLineUserList } = useSelector((state) => state.videoCall);

  const [webrtc, setWebrtc] = useState<any>();
  const [socket, setSocket] = useState<any>();
  console.log(webrtc);

  const initWebrtc = async () => {
    if (webrtc) {
      return;
    }

    if (DingRTC.checkSystemRequirements()) {
      setWebrtc(DingRTC.createClient());
    } else {
      setWebrtc('');
    }
  };

  function initSocket() {
    console.log(socket, '-----socket------');

    if (socket) {
      console.log(socket.readyState, '-----socket.readyState');
      //为1和2时是正在链接和连接中的状态
      if (socket.readyState === 1 || socket.readyState === 2) {
        return;
      }
    }
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    console.log(tempAuth, 'tempAuth,tempAuth');

    let basename =
      process.env.NODE_ENV === 'production' ? window.location.host : 'app.test.cnxapp.gov.cn';
    let address = `wss://${basename}/planning/ws/room/${tempAuth?.roomId}/${tempAuth?.userId}`;
    websocket({ address, onclose }, (roomSocket) => {
      setSocket(roomSocket);
    });
  }
  function onclose() {}
  RtcProvider.dispose = () => {
    console.log('---释放本地实例，关闭本地视频采集---');
    localStorage.removeItem('joinParams');
    if (webrtc) {
      if (localStorage.getItem('isOnline')) {
        localStorage.setItem('isOnline', '0');
      }
      webrtc.leave();
      window.location.reload();
      setTimeout(() => {
        message.warning('会议已结束');
      }, 1000);
    }
  };

  useEffect(() => {
    initWebrtc();
  }, []);

  return (
    <RtcContext.Provider value={{ webrtc, socket, initSocket }}>{children}</RtcContext.Provider>
  );
};

export default RtcProvider;
