import React, { useEffect, useRef, useContext, createContext, useState } from 'react';
import { useSelector, useDispatch } from '@/store';
import 'aliyun-webrtc-sdk';
import DingRTC from 'dingrtc';
import { message } from 'antd';
import websocket from './websocket';
import api from '@/services';

export const RtcContext = createContext({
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
  // const webrtcRef = useRef();
  const [webrtc, setWebrtc] = useState<any>();
  const [socket, setSocket] = useState<any>();
  console.log(webrtc);

  const initWebrtc = async () => {
    if (webrtc) {
      return;
    }

    // let aaa = DingRTC.createClient();
    // console.log(DingRTC.checkSystemRequirements(), 'ajsdkljaslk');
    if (DingRTC.checkSystemRequirements()) {
      setWebrtc(DingRTC.createClient());
    } else {
      setWebrtc('');
    }

    //@ts-ignore
    // let aliWebrtc = new window.AliRtcEngine();
    // await aliWebrtc
    //   .isSupport({
    //     isDebug: window.location.host.includes(':999') ? true : false,
    //   })
    //   .then((res) => {
    //     // isSupported = true;
    //     setWebrtc(aliWebrtc);
    //   })
    //   .catch((err) => {
    //     setWebrtc('');
    //     // isSupported = false;
    //     message.error(err.message);
    //   });

    //@ts-ignore
    // setWebrtc(new window.AliRtcEngine());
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
    // wss://wwwmedia.dg.cn/rhptteamworkapi/ws/online/{token}
    let basename =
      process.env.NODE_ENV === 'production' ? window.location.host : 'app.test.cnxapp.gov.cn';
    let address = `wss://${basename}/planning/ws/room/${tempAuth?.roomId}/${tempAuth?.userId}`;
    websocket({ address, onclose }, (roomSocket) => {
      setSocket(roomSocket);
    });
  }
  function onclose() {
    // initSocket();
  }
  //@ts-ignore
  RtcProvider.dispose = () => {
    console.log('---释放本地实例，关闭本地视频采集---');
    localStorage.removeItem('joinParams');
    if (webrtc) {
      if (localStorage.getItem('isOnline')) {
        localStorage.setItem('isOnline', '0');
      }
      // webrtc.stopPreview();
      // webrtc.unPublish();
      // webrtc.muteLocalMic(true);
      // webrtc.muteLocalCamera(true);
      // webrtc.dispose();
      // webrtc.destroy();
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
