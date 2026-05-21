import React, { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { useSelector, useDispatch } from '@/store';
import { useInitialState } from '@/.xylib';
import RtcProvider, { RtcContext } from '@/components/RtcProvider';
import { Modal, message, Tabs } from 'antd';
import { useHistory } from 'react-router-dom';
import OrgMap from '../OrgMap';
import Reporter from '../Reporter';
import VideoList from '../VideoList';
import Interview from '../Interview';
import PlanTask from '../PlanTask';
import Manuscripts from '../Manuscripts';
import CarsList from '../CarsList';
import BigViewVideoList from '../BigViewVideoList';
import arrowLeft from '@/assets/images/largeScreen/Arrow-left.png';
import arrowRight from '@/assets/images/largeScreen/Arrow-right.png';
import styles from './index.module.scss';
import api from '@/services';
import _ from 'lodash/debounce';
import { items } from '../../config';
import Header from '@/components/Header';
import Overview from '@/components/Overview';
import { CloudUtils } from 'cloud-xinyi';
import { getListItemInfo, formatAuthInfo, formatAuthInfo2 } from '@/utils';
import InviteToast from '@/components/InviteToast';
import DingRTC from 'dingrtc';

/**
 * 记者连线主页面，负责鉴权、建房、收发 WebSocket 消息，并联动地图和视频列表。
 */
const AllMode = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const { isRmptPlanning, tabKey } = CloudUtils.getQuery(history.location.search);

  /**
   * 根据路由参数确定默认展示的标签页。
   */
  const getInitTabKeyValue = () => {
    if (!tabKey || tabKey == '1') {
      return '1';
    } else if (tabKey == '2') {
      return '2';
    } else if (tabKey == '3') {
      return '3';
    } else {
      return '4';
    }
  };
  const { webrtc, socket, initSocket } = useContext(RtcContext);
  const { roomId, joinParams, onLineUserList, audioFlowParams, videoFlowParams } = useSelector(
    (state) => state.videoCall,
  );
  const { reporterList } = useSelector((state) => state.reporter);
  const { currentUser } = useInitialState();

  const [isOpen, setIsOpen] = useState(true);
  const [previewVido, setPreviewVido] = useState<any>({});
  const [previewAudio, setPreviewAudio] = useState<any>({});
  const [isShowVideoList, setIsShowVideoList] = useState(false);
  const [isShowBigVideoView, setIsShowBigVideoView] = useState(false);
  const [curTab, setCurTab] = useState(getInitTabKeyValue());
  const [locationData, setLocationData] = useState<any[]>([]);
  const [activeItem, setActiveItem] = useState<any>({});
  const [reporterInfo, setReporterInfo] = useState<any>({});
  const [reporterObj, setReporterObj] = useState<any>({});
  const [videoKey, setVideoKey] = useState('1');
  const [localUser, setLocalUser] = useState<any>({});
  const [previewUser, setPreviewUser] = useState<any>({});
  const [current, setCurrent] = useState<any>({});
  const [refreshFlag, setRefreshFlag] = useState(1);
  const [refreshVideoList, setRefreshVideoList] = useState(1);
  const [appInfo, setAppInfo] = useState({});

  /**
   * 判断当前账号是否为主持人。
   */
  const isHomeOwner = () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    return tempAuth?.isHost == 1 ? true : false;
  };

  /**
   * 拉取记者详情，用于侧边栏和地图卡片展示。
   */
  const getReporterDetail = (id) => {
    if (id) {
      const formData = new FormData();
      formData.append('reporterId', id);
      api.online.reporterDetail(formData).then((res) => {
        if (res.code === 0) {
          setReporterInfo(res.data);
        }
      });
    }
  };
  /**
   * 拉取记者补充信息，用于地图卡片展示。
   */
  const getReporterInfo = (id) => {
    if (id) {
      api.online.reporterInfo({ id }).then((res) => {
        if (res.status === 200) {
          setReporterObj(res.obj);
        }
      });
    }
  };
  /**
   * 进入房间前重新获取 DingRTC 鉴权信息，并初始化 WebSocket 连接。
   */
  const entryBeforAuth = async (roomId, userItem) => {
    const res = await api.online.getRtcAuth({
      identity: 1,
      roomId,
      userId: `${currentUser?.id}`,
    });
    if (res.status === 200) {
      localStorage.setItem('joinParams', JSON.stringify({ ...res.obj, isHost: 1 }));
      dispatch.videoCall.setJoinParams({ ...res.obj, isHost: 1 });
      setTimeout(() => {
        console.log('initSocket然后进入页面');
        initSocket();
      }, 0);
    }
  };
  /**
   * 邀请指定记者发起连线：创建房间、发起邀请并打开视频列表。
   */
  const inviteUser = async (userItem) => {
    console.log(userItem, 'userItem');
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    console.log(tempAuth, 'tempAuth');
    let roomIdMath = Math.floor(
      (Math.random() + Math.floor(Math.random() * 9 + 1)) * Math.pow(10, 9),
    );
    let params = {
      roomId: roomIdMath,
    };
    // 先判断是否已经创建过会议房间
    if (tempAuth?.roomId) {
      entryBeforAuth(tempAuth?.roomId, userItem);
      let userList = [
        {
          getuiId: userItem.getuiId || null,
          icon: userItem.headImg || userItem.headimg,
          identity: 0,
          name: userItem.userName || userItem?.username,
          userId: `${userItem?.userId || userItem?.id}`,
          userSourceId: userItem.userId || userItem?.id,
        },
      ];
      console.log(userList, 'userList');
      api.online.callCultureUser({ ...params, userList }).then((res) => {
        if (res.status === 200) {
          dispatch.videoCall.setOnLineUserList({
            type: 'CONNECT_USER',
            data: {
              data: userList,
            },
          });
          setIsShowVideoList(true);
        } else {
          message.warning(res.msg);
        }
      });
    } else {
      let userList = [
        {
          icon: currentUser.headImg,
          identity: 1,
          name: currentUser.username || currentUser.name,
          userId: `${currentUser.id}`,
        },
        {
          icon: userItem.headImg || userItem.headimg,
          identity: 0,
          name: userItem.userName || userItem?.username,
          userId: `${userItem?.userId || userItem?.id}`,
        },
      ];
      let roomRes = await api.online.getCreateRoom({
        roomId: roomIdMath,
        roomUserList: userList,
      });
      if (roomRes.status !== 200) {
        message.error('创建房间失败');
        return;
      }
      console.log('走这一步');
      entryBeforAuth(roomRes.obj?.roomId, userItem);
      // 目的是为了在鉴权之后才进到会议房间
      setTimeout(() => {
        dispatch.videoCall.setRoomId(roomRes.obj?.roomId);
        dispatch.videoCall.setOnLineUserList({
          type: 'CONNECT_USER',
          data: {
            data: userList,
          },
        });
        setIsShowVideoList(true);
      }, 0);
    }
  };
  /**
   * 结束当前连线，主持人关闭房间，非主持人主动挂断。
   */
  const closeRoomHandle = () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    Modal.confirm({
      title: '请确认是否结束记者连线？',
      onOk: async () => {
        if (tempAuth?.isHost == 1) {
          console.log(tempAuth, 'tempAuth');
          api.online.closeRoom({ roomId: tempAuth?.roomId }).then((res) => {
            if (res.status === 200) {
              dispatch.videoCall.setOnLineUserList({
                type: 'CLEAR_ALL',
                data: {
                  data: [],
                },
              });
              localStorage.removeItem('joinParams');
              if (localStorage.getItem('isOnline')) {
                localStorage.setItem('isOnline', '0');
              }
              RtcProvider.dispose();
              setIsShowVideoList(false);
              setIsShowBigVideoView(false);
              setVideoKey('1');
              socket.close();
            } else {
              message.error(res.message);
            }
            return;
          });
        } else {
          api.online
            .cmsRefuse({ roomId: tempAuth?.roomId, userId: tempAuth?.userId })
            .then((res) => {
              if (res.status === 200) {
                localStorage.removeItem('joinParams');
                localStorage.setItem('isOnline', '0');
                setIsShowVideoList(false);
                setIsShowBigVideoView(false);
                setVideoKey('1');
              } else {
                message.error(res.message);
              }
            });
        }
      },
    });
  };
  /**
   * 拉取房间内全部成员，刷新本地连线人员列表。
   */
  const getAllUser = (roomId) => {
    api.online.getRoomInfo({ roomId }).then((res) => {
      if (res.status === 200) {
        let temp = res?.obj?.users?.filter((item) => item.userId?.includes(currentUser.id));
        setLocalUser(temp[0]);
        let homeOwerList = res?.obj?.users?.filter((item) => item.identity === 1);
        homeOwerList = homeOwerList.map((item) => ({
          ...item,
          video: true,
        }));
        setPreviewUser(JSON.parse(JSON.stringify(homeOwerList[0])));
        console.log(homeOwerList[0], 'homeOwerList[0]');
        if (homeOwerList[0].video) {
        }
        console.log(res?.obj?.users, ' res?.data?.users');
        let otherUserList = res?.obj?.users?.filter((item) => item.identity === 0);
        otherUserList = otherUserList.map((item) => ({
          ...item,
          video: true,
        }));
        console.log(otherUserList, 'otherUserList');
        if (!isHomeOwner) {
          otherUserList = otherUserList.filter((item) => item.entered);
          console.log(otherUserList);
        }
        console.log('走getAllUser,RESET_ALL', [...homeOwerList, ...otherUserList]);
        dispatch.videoCall.setOnLineUserList({
          type: 'RESET_ALL',
          data: {
            data: JSON.parse(JSON.stringify([...homeOwerList, ...otherUserList])),
          },
        });
      }
    });
  };
  /**
   * 重新拉取房间成员并同步到 Redux，常用于邀请或状态变更后刷新。
   */
  const refreshUser = (roomId) => {
    api.online.getRoomInfo({ roomId }).then((res) => {
      if (res.status === 200) {
        console.log(res?.obj?.users, ' res?.obj?.users');

        let temp = res?.obj?.users?.filter((item) => item.userId?.includes(currentUser.id));
        setLocalUser(temp[0]);
        let homeOwerList = res?.obj?.users?.filter((item) => item.identity === 1);
        homeOwerList = homeOwerList.map((item) => ({
          ...item,
          video: true,
        }));
        let otherUserList = res?.obj?.users?.filter((item) => item.identity === 0);
        otherUserList = otherUserList.map((item) => ({
          ...item,
          video: true,
        }));
        console.log(otherUserList);

        let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
        if (tempAuth?.isHost != 1) {
          console.log('是否走了这里');

          otherUserList = otherUserList.filter((item) => item.entered);
        }
        console.log('走getAllUser,RESET_ALL', [...homeOwerList, ...otherUserList]);
        dispatch.videoCall.setOnLineUserList({
          type: 'RESET_ALL',
          data: {
            data: [...homeOwerList, ...otherUserList],
            isInvitation: true,
          },
        });
        setRefreshFlag(Date.now());
      }
    });
  };
  /**
   * 使用 DingRTC 加入房间并发布本地音视频流。
   */
  const join = async () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    await getAllUser(tempAuth?.roomId);

    let cameraTrack = {};
    await DingRTC.createCameraVideoTrack({
      frameRate: 15,
      dimension: 'VD_1280x720',
    })
      .then((res) => {
        cameraTrack = res;
      })
      .catch((err) => {
        console.log('err', err);
      });
    const micTrack = await DingRTC.createMicrophoneAudioTrack();
    setPreviewVido(cameraTrack);
    setPreviewAudio(micTrack);
    let name = currentUser.username || currentUser.name;

    webrtc
      .join(formatAuthInfo2(tempAuth, name))
      .then(() => {
        webrtc
          .publish([cameraTrack, micTrack])
          .then(
            (res) => {
              console.log('发布流成功');
            },
            (err) => {
              console.error(`推流失败：`, err);
            },
          )
          .finally(() => {});
      })
      .catch((err) => {
        console.error(`加入房间失败：`, err);
      });
  };
  /**
   * 监听远端成员加入事件，更新列表刷新状态。
   */
  function onJoin() {
    webrtc.on('user-joined', (user) => {
      console.table(user);
      if (user.userId) {
        setRefreshFlag(Date.now());
      }
    });
  }
  /**
   * 监听远端成员取消发布事件，同步对方音视频状态。
   */
  function onUnPublisher() {
    webrtc.on('user-unpublished', (user, mediaType, auxiliary) => {
      console.log('user', user);

      webrtc
        .unsubscribe(user.userId, 'video', false)
        .then((track) => {
          console.log('取消成功===================', track);
          chnageUserListInfo(user.userId, ['VIDEO_OFF'], false);
        })
        .catch((err) => {
          console.log('取消失败', err);
        });

      webrtc
        .unsubscribe('mcu', 'audio', false)
        .then((track) => {
          console.log('取消成功===================', track);
          chnageUserListInfo(user.userId, ['AUDIO_OFF'], false);
        })
        .catch((err) => {
          console.log('取消失败', err);
        });
    });
  }
  /**
   * 监听远端成员发布事件并订阅其音视频流。
   */
  function onPublisher() {
    console.log('onPublisher***********************');
    webrtc.on('user-published', (user, mediaType, auxiliary) => {
      console.log('user===================', user);
      console.log('mediaType===================', mediaType);
      console.log('auxiliary===================', auxiliary);
      const userId = user.userId;
      webrtc
        .subscribe('mcu', 'audio', false)
        .then((ress) => {
          console.log('监听成功===================音频', ress);

          let audioFlowObj = {
            flowInfo: ress,
            userId,
          };
          let audioFlowArr = audioFlowParams;
          audioFlowArr.push(audioFlowObj);
          dispatch.videoCall.setAudioFlowParams(audioFlowArr);

          let domId = `video-item-${userId}`;
          if (previewUser?.userId === userId && isShowBigVideoView && videoKey === '2') {
            domId = 'mainVideo';
          }
          setTimeout(() => {
            ress?.play(`#${domId}`);
          }, 0);
        })
        .catch((err) => {
          console.log('订阅失败音频', err);
        });

      webrtc
        .subscribe(userId, 'video', false)
        .then((ress) => {
          console.log('监听成功===================视频', ress);

          let videoFlowObj = {
            flowInfo: ress,
            userId,
          };
          let videoFlowArr = videoFlowParams;
          videoFlowArr.push(videoFlowObj);
          dispatch.videoCall.setVideoFlowParams(videoFlowArr);

          setRefreshFlag(Date.now());

          let domId = `video-item-${userId}`;
          console.log('previewUser', previewUser);
          console.log('userId', userId);
          if (previewUser?.userId === userId && isShowBigVideoView && videoKey === '2') {
            domId = 'mainVideo';
          }
          console.log(webrtc, 'webrtc');
          setTimeout(() => {
            ress?.play(`#${domId}`);
          }, 0);
        })
        .catch((err) => {
          console.log('订阅失败视频', err);
        });
    });
  }
  /**
   * 监听成员离开事件，必要时结束整个连线。
   */
  function onLeave() {
    webrtc.on('user-left', (user) => {
      if (previewUser.userId === user.userId) {
        setPreviewUser({});
      }
      console.log('leave');
      let tempUserList = onLineUserList.filter((item) => item.userId != user.userId);
      let leaveUser = onLineUserList.filter((item) => item.userId == user.userId)[0];
      dispatch.videoCall.setOnLineUserList({
        type: 'RESET_ALL',
        data: {
          data: JSON.parse(JSON.stringify(tempUserList)),
        },
      });
      //如果离开的是主持人，那么这个视频列表页面就关闭
      if (leaveUser.identity) {
        message.warning(`${leaveUser.name} 离开通话，会议结束`);
        RtcProvider.dispose();
        setIsShowBigVideoView(false);
        setVideoKey('1');
        setIsShowVideoList(false);
      }
    });
  }
  /**
   * 预览指定成员的视频流，并在大画面中切换展示。
   */
  function preview(userInfo) {
    zoom().then((res) => {
      console.log(userInfo, 'userInfo');

      if (userInfo.userId?.includes(currentUser.id)) {
        console.log('预览mainVideo');
        let cameraTrack = previewVido;
        setTimeout(() => {
          previewUser.video && cameraTrack.play(`#mainVideo`);
        }, 0);
      } else {
        console.log('预览vido');

        setTimeout(() => {
          let audioArr = [];
          audioFlowParams.forEach((item) => {
            let ids = audioArr.map((itm) => itm.userId);
            let num = ids.indexOf(item.userId);
            if (num === -1) {
              audioArr.push(item);
            } else {
              audioArr.splice(num, 1);
              audioArr.push(item);
            }
          });

          if (audioArr.length) {
            audioArr.forEach((item) => {
              if (item.userId === userInfo.userId) {
                item.flowInfo.play(`#mainVideo`);
              }
            });
          }

          let videoArr = [];
          videoFlowParams.forEach((item) => {
            let ids = videoArr.map((itm) => itm.userId);
            let num = ids.indexOf(item.userId);
            if (num === -1) {
              videoArr.push(item);
            } else {
              videoArr.splice(num, 1);
              videoArr.push(item);
            }
          });

          if (videoArr.length) {
            videoArr.forEach((item) => {
              if (item.userId === userInfo.userId) {
                item.flowInfo.play(`#mainVideo`);
              }
            });
          }
        }, 0);
      }
      setPreviewUser(JSON.parse(JSON.stringify(userInfo)));
    });
  }
  /**
   * 关闭指定成员音频；本地成员直接静音，本地之外成员通过 WebSocket 同步。
   */
  const AUDIO_OFF = async (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'AUDIO_OFF',
      data: {
        userId: info.userId,
        roomId,
        operatorId: currentUser.id,
      },
    });
    if (previewUser.userId === info.userId) {
      setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, audio: false })));
    }
    if (info.userId?.includes(currentUser.id)) {
      webrtc.configLocalAudioPublish = false;
      let micTrack = previewAudio;
      micTrack.setMuted(true);
    } else {
      isSend && socket.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };
  /**
   * 打开指定成员音频；本地成员直接恢复采集，其他成员通过 WebSocket 同步。
   */
  const AUDIO_ON = (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'AUDIO_ON',
      data: {
        userId: info.userId,
        roomId,
        optUserId: currentUser.id,
      },
    });
    if (previewUser.userId === info.userId) {
      setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, audio: true })));
    }
    if (info.userId?.includes(currentUser.id)) {
      webrtc.configLocalAudioPublish = true;
      let micTrack = previewAudio;
      micTrack.setMuted(false);
    } else {
      isSend && socket.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };
  /**
   * 关闭指定成员视频；本地成员直接关闭摄像头，其他成员通过 WebSocket 同步。
   */
  const VIDEO_OFF = async (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'VIDEO_OFF',
      data: {
        userId: info.userId,
        roomId,
        operatorId: currentUser.id,
      },
    });
    if (previewUser.userId === info.userId) {
      setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, video: false })));
    }
    if (info.userId?.includes(currentUser.id)) {
      webrtc.configLocalCameraPublish = false;

      let cameraTrack = previewVido;
      cameraTrack.setMuted(true);
    } else {
      isSend && socket.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };

  /**
   * 打开指定成员视频；本地成员必要时补发视频流，其他成员通过 WebSocket 同步。
   */
  const VIDEO_ON = async (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'VIDEO_ON',
      data: {
        userId: info.userId,
        roomId: info.roomId,
        operatorId: currentUser.id,
      },
    });
    if (previewUser.userId === info.userId && isShowBigVideoView && videoKey === '2') {
      console.log(preview, 'previewUser');
      setTimeout(() => {
        setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, video: true })));
      }, 0);
    }
    if (info.userId?.includes(currentUser.id)) {
      webrtc.configLocalCameraPublish = true;
      console.log('自己操作自己走发布流程', sendMessage);
      console.log('previewUser', previewUser);
      console.log('info', info);

      let cameraTrack = previewVido;
      if (Object.keys(cameraTrack).length === 0) {
        await DingRTC.createCameraVideoTrack({
          frameRate: 15,
          dimension: 'VD_1280x720',
        })
          .then((res) => {
            res.play(`#video-item-${info.userId}`);
            cameraTrack = res;
          })
          .catch((err) => {
            console.log('err', err);
          });
        const micTrack = await DingRTC.createMicrophoneAudioTrack();

        webrtc.publish([cameraTrack, micTrack]).then(
          (res) => {
            isSend && socket.send(sendMessage);
            setRefreshFlag(Date.now());
          },
          (err) => {},
        );
      } else {
        cameraTrack.setMuted(false);
      }

      if (!(previewUser?.userId === info.userId && isShowBigVideoView && videoKey === '2')) {
        console.log(
          document.getElementById(`video-item-${info.userId}`),
          'document.getElementById(`video-item-${userId}`)',
        );
        cameraTrack.play(`#video-item-${info.userId}`);
        setRefreshFlag(Date.now());
      }
    } else {
      console.log('previewUser', previewUser);
      console.log('info', info);
      if (previewUser.userId === info.userId && isShowBigVideoView && videoKey === '2') {
        console.log(info.userId);
        console.log(document.getElementById(`mainVideo`));
        webrtc.setDisplayRemoteVideo(info.userId, document.getElementById(`mainVideo`), 1);
      } else {
        console.log(
          document.getElementById(`video-item-${info.userId}`),
          'document.getElementById(`video-item-${info.userId}`)',
        );
        console.log('走这个流层了嘛', refreshFlag);

        setRefreshFlag(Date.now());
      }
      isSend && socket?.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };
  /**
   * 将已挂断或未接通的成员重新发起邀请。
   */
  const recall = (info) => {
    console.log('userItemd', info);
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    let tempStr1 = info.userId.split('_').length > 1 ? info.userId.split('_')[1] : '';
    let tempStr2 = info.userId.split('-').length > 1 ? info.userId.split('-')[1] : '';
    let params = {
      id: tempStr1,
      type: tempStr2[0] === 'c' ? 1 : 0,
    };
    api.online.callCultureUser({ roomId: tempAuth.roomId, userList: [params] }).then((res) => {
      if (res.status === 200) {
        refreshUser(tempAuth.roomId);
      }
    });
  };
  /**
   * 挂断指定成员，并同步更新房间中的在线成员列表。
   */
  const OFF_LINE = (info) => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    Modal.confirm({
      title: tempAuth?.isHost
        ? `请确认是否挂断该记者？`
        : tempAuth?.userId?.includes(info.userId)
        ? `请确认是否结束连线`
        : `请确认是否结束记者连线?`,
      onOk() {
        api.online.cmsRefuse({ roomId: tempAuth?.roomId, userId: info.userId }).then((res) => {
          if (res.status === 200) {
            //不为主持人的话清空localStorage
            if (tempAuth?.isHost !== 1) {
              localStorage.removeItem('joinParams');
              localStorage.setItem('isOnline', '0');
            }
            if (tempAuth?.userId?.includes(info.userId)) {
              dispatch.videoCall.setOnLineUserList({
                type: 'RESET_ALL',
                data: {
                  data: [],
                },
              });
              socket.close();
              RtcProvider.dispose();
              setIsShowVideoList(false);
              return;
            } else {
              const refreshArr = onLineUserList.filter(
                (item) => !item.userId.includes(info.userId),
              );
              dispatch.videoCall.setOnLineUserList({
                type: 'RESET_ALL',
                data: {
                  data: refreshArr,
                },
              });
            }
          }
        });
      },
    });
  };
  /**
   * 预留的挂断回调，当前由其他操作入口统一处理。
   */
  const hangup = () => {};
  const optFun = {
    preview,
    hangup,
    AUDIO_OFF,
    AUDIO_ON,
    VIDEO_OFF,
    VIDEO_ON,
    recall,
    OFF_LINE,
  };
  /**
   * 根据事件类型修改成员音视频状态，并触发对应的业务处理。
   */
  function chnageUserListInfo(userId, typeList, isSend) {
    let currentUserIndex = onLineUserList.findIndex((item) => item.userId == userId);
    let tempuserList = onLineUserList;
    typeList.map((item) => {
      let nowType = item;
      switch (item) {
        case 'VIDEO_ON':
        case 'VIDEO_ON_APP':
          tempuserList[currentUserIndex].video = true;
          nowType = 'VIDEO_ON';
          break;
        case 'VIDEO_OFF':
        case 'VIDEO_OFF_APP':
          tempuserList[currentUserIndex].video = false;
          nowType = 'VIDEO_OFF';
          break;
        case 'AUDIO_ON':
        case 'AUDIO_ON_APP':
          tempuserList[currentUserIndex].audio = true;
          nowType = 'AUDIO_ON';
          break;
        case 'AUDIO_OFF':
        case 'AUDIO_OFF_APP':
          tempuserList[currentUserIndex].audio = false;
          nowType = 'AUDIO_OFF';
          break;
        default:
          break;
      }
      console.log('nowType', nowType);
      if (nowType) optFun[nowType](tempuserList[currentUserIndex], isSend);
    });
    let temp = tempuserList?.filter((item) => item.userId?.includes(currentUser.id));
    setLocalUser(temp[0]);
    dispatch.videoCall.setOnLineUserList({
      type: 'RESER_ALL',
      data: {
        data: JSON.parse(JSON.stringify(tempuserList)),
      },
    });
  }
  /**
   * 统一处理成员卡片上的预览、音视频开关和挂断操作。
   */
  const optHandle = (userInfo, type) => {
    if (type === 'preview') {
      console.log(type, userInfo);
      optFun[type](userInfo);
    } else {
      setCurrent(userInfo);
      chnageUserListInfo(userInfo.userId, [type], true);
    }
  };
  /**
   * 监听 WebSocket 消息，并根据事件类型同步房间状态。
   */
  const onMessage = () => {
    console.log('--message步骤--');
    socket.onmessage = (response) => {
      console.log('response.data', response.data);
      const { event, data = {} } = JSON.parse(response.data) || {
        data: {
          roomId: null,
          userId: null,
          operatorId: null,
        },
        event: '',
      };
      let tempAuth = JSON.parse(localStorage.getItem('joinParams'));

      if (event === 'CAT_CONNECT') {
        const dataArr = onLineUserList.find((item) => {
          if (item.userId === data.userId || `app-${item.userId}` === data.userId) {
            return item;
          }
        });
        if (dataArr?.name) {
          message.warning(`${dataArr?.name} 离开通话`);
        }
        refreshUser(data?.roomId);
        return;
      }
      if (event === 'CLOSE_CONNECT') {
        message.warning('会议已结束');
        console.log('清空用户列表项');
        dispatch.videoCall.setOnLineUserList({
          type: 'CLEAR_ALL',
          data: {
            data: [],
          },
        });
        localStorage.removeItem('joinParams');
        socket.close();
        RtcProvider.dispose();
        socket.onclose = () => {};
        setTimeout(() => {
          setIsShowVideoList(false);
          setIsShowBigVideoView(false);
          setVideoKey('1');
        }, 0);
        return;
      }
      if (event === 'CONNECTION_REJECT') {
        console.log(data, `'app-'${data.userId}`);
        console.log(onLineUserList, 'onMessage');
        const dataArr = onLineUserList.find((item) => {
          if (item.userId === data.userId || `app-${item.userId}` === data.userId) {
            return item;
          }
        });
        console.log(dataArr);
        if (dataArr?.name) {
          message.warning(`${dataArr?.name}拒绝了通话邀请！`);
          refreshUser(data?.roomId);
        }
        return;
      }
      if (event === 'CONNECTION_PASS') {
        refreshUser(data?.roomId);
        return;
      }
      if (event === 'GET_USER_INFO') {
        return;
      }
      if (data?.roomId != tempAuth?.roomId) {
        return;
      }
      if (currentUser.id == data.operatorId) {
        return;
      }
      chnageUserListInfo(data.userId, [event], false);
    };
  };

  /**
   * 预留的 WebSocket 关闭入口，当前由外层统一管理。
   */
  const closeWs = () => {};
  /**
   * 在大小屏切换时恢复当前预览成员的视频显示。
   */
  async function zoom() {
    console.log(isShowBigVideoView, videoKey, previewUser);

    if (previewUser.userId?.includes(currentUser.id) && isShowBigVideoView && videoKey == '2') {
      console.log(
        document.getElementById(`video-item-${previewUser.userId}`),
        'document.getElementById(`video-item-${previewUser.userId}`)',
      );

      let cameraTrack = previewVido;
      previewUser.video && cameraTrack.play(`#video-item-${previewUser.userId}`);
    } else {
      console.log(
        document.getElementById(`video-item-${previewUser.userId}`),
        'document.getElementById(`video-item-${previewUser.userId}`)',
      );
    }
  }
  useEffect(() => {
    if (socket && onLineUserList.length > 1) {
      onMessage();
    }
  }, [socket, onLineUserList, isShowVideoList, isShowBigVideoView]);

  useEffect(() => {
    if (webrtc && onLineUserList.length > 1) {
      onJoin();
      onUnPublisher();
      onLeave();
    }
  }, [webrtc]);

  useEffect(() => {
    if (webrtc && socket) {
      join();
      onPublisher();
    }
  }, [webrtc, socket]);

  return (
    <>
      <div className={styles.container}>
        {!isRmptPlanning && <Header />}
        {!isShowBigVideoView ? (
          <>
            <OrgMap
              list={locationData}
              item={activeItem}
              reporterInfo={reporterInfo}
              reporterObj={reporterObj}
              inviteUser={inviteUser}
              onLineUserList={onLineUserList}
              isShowVideoList={isShowVideoList}
            />
            <div
              className={styles.sidebar}
              style={{
                left: isOpen ? '0.2rem' : '-5.04rem',
                top: !isRmptPlanning ? 'calc(68px + 0.2rem)' : 'calc(0px + 0.2rem)',
                borderRadius: '5px',
                height: !isRmptPlanning ? 'calc(95% - 68px)' : 'calc(95% - 0px)',
              }}
            >
              <div style={{ height: '100%' }}>
                <div className={styles.fixListHeader}>
                  <Tabs
                    defaultActiveKey="1"
                    activeKey={curTab}
                    onChange={(value) => {
                      setCurTab(value);
                    }}
                    items={items}
                  />
                </div>
                <div style={{ height: 'calc(100% - 0.72rem)' }}>
                  {curTab === '1' && !isShowVideoList ? (
                    <Reporter
                      setLocationData={setLocationData}
                      setActiveItem={setActiveItem}
                      getReporterDetail={getReporterDetail}
                      getReporterInfo={getReporterInfo}
                      setIsShowVideoList={setIsShowVideoList}
                      setIsShowBigVideoView={setIsShowBigVideoView}
                      inviteUser={inviteUser}
                      optHandle={optHandle}
                      localUser={localUser}
                    />
                  ) : (
                    curTab === '1' &&
                    isShowVideoList && (
                      <VideoList
                        refreshUser={refreshUser}
                        getAllUser={getAllUser}
                        refreshVideoList={refreshVideoList}
                        current={current}
                        refreshFlag={refreshFlag}
                        onLineUserList={onLineUserList}
                        localUser={localUser}
                        optHandle={optHandle}
                        isShowVideoList={isShowVideoList}
                        setIsShowVideoList={setIsShowVideoList}
                        setIsShowBigVideoView={setIsShowBigVideoView}
                        closeRoomHandle={closeRoomHandle}
                      />
                    )
                  )}
                  {curTab === '2' && (
                    <PlanTask
                      setLocationData={setLocationData}
                      setActiveItem={setActiveItem}
                      getReporterDetail={getReporterDetail}
                      getReporterInfo={getReporterInfo}
                    />
                  )}
                  {curTab === '3' && (
                    <Manuscripts
                      setLocationData={setLocationData}
                      setActiveItem={setActiveItem}
                      getReporterDetail={getReporterDetail}
                      getReporterInfo={getReporterInfo}
                    />
                  )}
                  {curTab === '4' && (
                    <CarsList
                      setLocationData={setLocationData}
                      setActiveItem={setActiveItem}
                      getReporterDetail={getReporterDetail}
                    />
                  )}
                </div>
              </div>

              <div
                className={styles.sidebarIsOpen}
                onClick={() => {
                  setIsOpen(!isOpen);
                }}
              >
                {isOpen ? (
                  <span className={styles.isOpenBtn}>
                    收 <br /> 起 <img src={arrowLeft} />
                  </span>
                ) : (
                  <span className={styles.isOpenBtn}>
                    展<br />开<img src={arrowRight} />
                  </span>
                )}
              </div>
            </div>
          </>
        ) : (
          <BigViewVideoList
            refreshFlag={refreshFlag}
            previewUser={previewUser}
            setPreviewUser={setPreviewUser}
            localUser={localUser}
            current={current}
            setTabKey={setVideoKey}
            tabKey={videoKey}
            isShowBigVideoView={isShowBigVideoView}
            setIsShowBigVideoView={setIsShowBigVideoView}
            setIsShowVideoList={setIsShowVideoList}
            getAllUser={getAllUser}
            optHandle={optHandle}
            chnageUserListInfo={chnageUserListInfo}
            closeRoomHandle={closeRoomHandle}
          />
        )}
      </div>
      <InviteToast
        setTabKey={setVideoKey}
        isShowBigVideoView={isShowBigVideoView}
        setIsShowVideoList={setIsShowVideoList}
        isShowVideoList={isShowVideoList}
        setIsShowBigVideoView={setIsShowBigVideoView}
      />
    </>
  );
};

export default AllMode;
