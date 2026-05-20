import React, { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { useSelector, useDispatch } from '@/store';
import { useInitialState } from '@/.xylib';
import RtcProvider, { RtcContext } from '@/components/RtcProvider';
import { Modal, message, Tabs } from 'antd';
import { useHistory } from 'react-router-dom';
import OrgMap from '../OrgMap';
import Reporter from '../Reporter'; //记者列表
import VideoList from '../VideoList'; //通话列表
import Interview from '../Interview'; //采访安排
import PlanTask from '../PlanTask'; //策划任务
import Manuscripts from '../Manuscripts'; //稿件动态
import CarsList from '../CarsList'; //车辆列表
import BigViewVideoList from '../BigViewVideoList'; //大屏模式视频列表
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

const AllMode = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const { isRmptPlanning, tabKey } = CloudUtils.getQuery(history.location.search);
  //获取路径中的参数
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
  const [previewVido, setPreviewVido] = useState({});
  const [previewAudio, setPreviewAudio] = useState({});
  const [isShowVideoList, setIsShowVideoList] = useState(false); //是否显示视频列表
  const [isShowBigVideoView, setIsShowBigVideoView] = useState(false); //是否显示大屏模式的视频列表
  const [curTab, setCurTab] = useState(getInitTabKeyValue());
  const [locationData, setLocationData] = useState([]); //有定位的数据
  const [activeItem, setActiveItem] = useState<any>({}); //选中的数据
  const [reporterInfo, setReporterInfo] = useState<any>({}); // 地图上的记者详情
  const [reporterObj, setReporterObj] = useState({}); //v2.2.2增加记者详情接口，与上方返回内容不同
  const [videoKey, setVideoKey] = useState('1'); //大屏视频列表模式中的平铺模式or会议模式
  const [localUser, setLocalUser] = useState({}); // 本地用户
  const [previewUser, setPreviewUser] = useState({}); // 预览用户
  const [current, setCurrent] = useState({});
  const [refreshFlag, setRefreshFlag] = useState(1); //刷新视频模块组件
  const [refreshVideoList, setRefreshVideoList] = useState(1); //刷新视频列表模式
  const [appInfo, setAppInfo] = useState({}); //用户信息app
  //是否是主持人
  const isHomeOwner = () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    return tempAuth?.isHost == 1 ? true : false;
  };

  // 记者详情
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
  //v2.2.2增加记者详情，与上方返回内容不同
  const getReporterInfo = (id) => {
    if (id) {
      api.online.reporterInfo({ id }).then((res) => {
        if (res.status === 200) {
          setReporterObj(res.obj);
        }
      });
    }
  };
  //进入聊天室前进行鉴权
  const entryBeforAuth = async (roomId, userItem) => {
    const res = await api.online.getRtcAuth({
      identity: 1,
      roomId,
      userId: `${currentUser?.id}`,
    });
    if (res.status === 200) {
      localStorage.setItem('joinParams', JSON.stringify({ ...res.obj, isHost: 1 }));
      dispatch.videoCall.setJoinParams({ ...res.obj, isHost: 1 }); //identity //是否是主持人0否1是
      setTimeout(() => {
        console.log('initSocket然后进入页面');
        initSocket();
      }, 0);
    }
  };
  //获取appId
  // const getUserAppId = () => {
  //   api.online
  //     .getAppId({
  //       lesseeId: currentUser.lesseeId,
  //       moduleCode: 'CED',
  //     })
  //     .then((res) => {
  //       if (res.status === 200) {
  //         localStorage.setItem('appInfo', JSON.stringify(res.data));
  //         setAppInfo(res.data);
  //       }
  //     });
  // };
  //邀请某位用户进行视频通话
  const inviteUser = async (userItem) => {
    console.log(userItem, 'userItem');
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    console.log(tempAuth, 'tempAuth');
    let roomIdMath = Math.floor(
      (Math.random() + Math.floor(Math.random() * 9 + 1)) * Math.pow(10, 9),
    );
    let params = {
      // alert: '邀请您视频通话',
      // appId: appInfo?.appId || '',
      // componentStr: '',
      // connectionPushRequest: {
      //   callType: 2,
      //   hostId: `admin-${currentUser.id}`,
      //   icon: currentUser.headImg,
      //   liveTitle: '',
      //   reporterId: '',
      //   roomId: roomIdMath,
      //   singleCall: 0,
      //   startDate: '',
      // },
      // packageStr: '',
      // title: '',
      roomId: roomIdMath,
      // userInfoList: [
      //   {
      //     clientId: userItem?.getuiId || userItem.deviceToken,
      //     userId: `${userItem?.userId || userItem?.id}`,
      //     userOriginalId: userItem?.userId || userItem?.id,
      //     identity: 0,
      //     name: userItem.userName,
      //   },
      // ],
    };
    //先判断是否已经创建过会议房间
    if (tempAuth?.roomId) {
      //进入房间前鉴权
      entryBeforAuth(tempAuth?.roomId, userItem);
      //用户信息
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
          setIsShowVideoList(true); //邀请人员成功跳转到视频通话页面
        } else {
          message.warning(res.msg);
        }
      });
    } else {
      //第一个对象当前用户信息，第二个邀请的某用户息
      let userList = [
        {
          // getuiId: currentUser.getuiId,
          icon: currentUser.headImg,
          identity: 1,
          name: currentUser.username || currentUser.name,
          userId: `${currentUser.id}`,
          // userSourceId: currentUser.id,
        },
        {
          // getuiId: userItem.getuiId || null,
          icon: userItem.headImg || userItem.headimg,
          identity: 0,
          name: userItem.userName || userItem?.username,
          userId: `${userItem?.userId || userItem?.id}`,
          // userSourceId: userItem.userId || userItem?.id,
        },
      ];
      //创建房间
      let roomRes = await api.online.getCreateRoom({
        // lesseeId: currentUser.lesseeId,
        roomId: roomIdMath,
        roomUserList: userList,
      });
      if (roomRes.status !== 200) {
        message.error('创建房间失败');
        return;
      }
      console.log('走这一步');
      /* start 这一步是为了创建房间时给客户端推流 */

      // api.online.callCultureUser({ ...params, userList }).then((res) => {});
      /* end 这一步是为了创建房间时给客户端推流 */
      //进入房间前鉴权
      entryBeforAuth(roomRes.obj?.roomId, userItem);
      //目的是为了在鉴权之后才进到会议房间
      setTimeout(() => {
        dispatch.videoCall.setRoomId(roomRes.obj?.roomId);
        dispatch.videoCall.setOnLineUserList({
          type: 'CONNECT_USER',
          data: {
            data: userList,
          },
        });
        setIsShowVideoList(true); //邀请人员成功跳转到视频通话页面
        // setIsShowBigVideoView(true);
      }, 0);
    }
  };
  //指挥中心挂断链接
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
              //关闭视频列表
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
        // homeOwerList[0].video = true;
        setPreviewUser(JSON.parse(JSON.stringify(homeOwerList[0])));
        console.log(homeOwerList[0], 'homeOwerList[0]');
        if (homeOwerList[0].video) {
          // preview(homeOwerList[0]);
        }
        console.log(res?.obj?.users, ' res?.data?.users');
        let otherUserList = res?.obj?.users?.filter((item) => item.identity === 0);
        otherUserList = otherUserList.map((item) => ({
          ...item,
          video: true,
        }));
        // otherUserList[0].video = true;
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
        // homeOwerList[0].video = true;
        let otherUserList = res?.obj?.users?.filter((item) => item.identity === 0);
        otherUserList = otherUserList.map((item) => ({
          ...item,
          video: true,
        }));
        // otherUserList[0].video = true;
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
  const join = async () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    // @ts-ignore
    await getAllUser(tempAuth?.roomId);

    // 摄像头轨道
    let cameraTrack = {};
    await DingRTC.createCameraVideoTrack({
      frameRate: 15,
      dimension: 'VD_1280x720',
    })
      .then((res) => {
        // res.play(`#aabbcc`);
        cameraTrack = res;
      })
      .catch((err) => {
        console.log('err', err);
      });
    // // 麦克风轨道
    const micTrack = await DingRTC.createMicrophoneAudioTrack();
    // micTrack.play();
    // let cameraTrack = previewVido;
    // let micTrack = previewAudio;
    setPreviewVido(cameraTrack);
    setPreviewAudio(micTrack);
    // micTrack.stop();
    // cameraTrack.play('#aabbcc');
    let name = currentUser.username || currentUser.name;

    webrtc
      .join(formatAuthInfo2(tempAuth, name))
      .then(() => {
        // @ts-ignore
        // webrtc.enableHighDefinitionPreview(false);
        // @ts-ignore
        // webrtc.configLocalAudioPublish = true;
        // @ts-ignore
        // webrtc.configLocalCameraPublish = false;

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
          .finally(() => {
            // cameraTrack.play('#aabbcc');
          });
      })
      .catch((err) => {
        console.error(`加入房间失败：`, err);
      });
    // webrtc // @ts-ignore
    //   .joinChannel(formatAuthInfo(tempAuth), currentUser.username)
    //   .then(() => {
    //     // @ts-ignore
    //     webrtc.publish().then(
    //       (res) => {
    //         console.log('发布流成功');
    //       },
    //       (err) => {
    //         console.error(`推流失败：`, err);
    //       },
    //     );
    //   })
    //   .catch((err) => {
    //     console.error(`加入房间失败：`, err);
    //   });
  };
  function onJoin() {
    webrtc.on('user-joined', (user) => {
      console.table(user);
      if (user.userId) {
        let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
        // refreshUser(tempAuth?.roomId);
        setRefreshFlag(Date.now());
      }
    });
    // webrtc.on('onJoin', (publisher) => {
    //   // console.log('onJoin');
    //   console.table(publisher);
    //   if (publisher.userId) {
    //     let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    //     refreshUser(tempAuth?.roomId);
    //     // this.UPDATE_USER_LIST();
    //   }
    // });
  }
  function onUnPublisher() {
    // @ts-ignore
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

      // webrtc
      //   .unsubscribe(user.userId, mediaType, auxiliary)
      //   .then((track) => {
      //     console.log('取消成功===================', track);
      //     chnageUserListInfo(user.userId, ['AUDIO_OFF', 'VIDEO_OFF'], false);
      //   })
      //   .catch((err) => {
      //     console.log('取消失败', err);
      //   });
    });
    // @ts-ignore
    // webrtc.on('onUnPublisher', (publisher) => {
    //   console.log('onUnPublisher', publisher);
    //   const userId = publisher.userId;
    //   chnageUserListInfo(userId, ['AUDIO_OFF', 'VIDEO_OFF'], false);
    // });
  }
  function onPublisher() {
    console.log('onPublisher***********************');
    // @ts-ignore
    webrtc.on('user-published', (user, mediaType, auxiliary) => {
      console.log('user===================', user);
      console.log('mediaType===================', mediaType);
      console.log('auxiliary===================', auxiliary);
      const userId = user.userId;
      // @ts-ignore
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
          // ress.play(`#uid${userId}`);

          let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
          // let flag = false;
          // let tempCurrentUser = {};
          // for (let i = 0; i < onLineUserList.length; i++) {
          //   if (onLineUserList[i].userId == userId) {
          //     flag = true;
          //     // tempCurrentUser = onLineUserList[i];
          //   }
          // }
          // @ts-ignore
          // const streamConfigs = webrtc.getUserInfo(userId).streamConfigs;
          // if (streamConfigs) {
          //   // 大流状态
          //   const streamLargeStatus = getListItemInfo({
          //     list: streamConfigs,
          //     value: 'sophon_video_camera_large',
          //     key: 'label',
          //   })['state'];
          //   // 小流状态
          //   const streamSmallStatus = getListItemInfo({
          //     list: streamConfigs,
          //     value: 'sophon_video_camera_small',
          //     key: 'label',
          //   })['state'];
          //   // 音频状态
          //   const audioStatus = getListItemInfo({
          //     list: streamConfigs,
          //     value: 'sophon_audio',
          //     key: 'label',
          //   })['state'];
          //   let optArr = [];
          //   if (streamLargeStatus !== 'active' && streamSmallStatus !== 'active') {
          //     // 判断视频按钮是否off
          //     optArr.push('VIDEO_OFF');
          //   } else {
          //     optArr.push('VIDEO_ON');
          //   }
          //   if (audioStatus !== 'active') {
          //     // 判断音频按钮是否off
          //     optArr.push('AUDIO_OFF');
          //   } else {
          //     optArr.push('AUDIO_ON');
          //   }
          //   if (flag) {
          //     // @ts-ignore
          //     if (!tempCurrentUser.entered) {
          //       // @ts-ignore
          //       refreshUser(tempAuth.roomId);
          //     } else {
          //       chnageUserListInfo(userId, optArr, false);
          //     }
          //   } else {
          //     // @ts-ignore
          //     refreshUser(tempAuth.roomId);
          //   }
          // }
          // let dom = document.getElementById(`video-item-${userId}`); // @ts-ignore
          // refreshUser(tempAuth.roomId);
          setRefreshFlag(Date.now());

          let domId = `video-item-${userId}`;
          console.log('previewUser', previewUser);
          console.log('userId', userId);
          if (previewUser?.userId === userId && isShowBigVideoView && videoKey === '2') {
            // dom = document.getElementById(`mainVideo`);
            domId = 'mainVideo';
          }
          console.log(webrtc, 'webrtc');
          // @ts-ignore
          setTimeout(() => {
            // let displayRes = webrtc.setDisplayRemoteVideo(userId, dom, 1);
            ress?.play(`#${domId}`);
          }, 0);
        })
        .catch((err) => {
          console.log('订阅失败视频', err);
        });
    });
    // webrtc.on('onPublisher', (publisher) => {
    //   const userId = publisher.userId;
    //   webrtc // @ts-ignore
    //     .subscribe(userId)
    //     .then((res) => {
    //       console.log('订阅成功');
    //       let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    //       let flag = false;
    //       let tempCurrentUser = {};
    //       for (let i = 0; i < onLineUserList.length; i++) {
    //         if (onLineUserList[i].userId == userId) {
    //           flag = true;
    //           tempCurrentUser = onLineUserList[i];
    //         }
    //       }
    //       // @ts-ignore
    //       const streamConfigs = webrtc.getUserInfo(userId).streamConfigs;
    //       if (streamConfigs) {
    //         // 大流状态
    //         const streamLargeStatus = getListItemInfo({
    //           list: streamConfigs,
    //           value: 'sophon_video_camera_large',
    //           key: 'label',
    //         })['state'];
    //         // 小流状态
    //         const streamSmallStatus = getListItemInfo({
    //           list: streamConfigs,
    //           value: 'sophon_video_camera_small',
    //           key: 'label',
    //         })['state'];
    //         // 音频状态
    //         const audioStatus = getListItemInfo({
    //           list: streamConfigs,
    //           value: 'sophon_audio',
    //           key: 'label',
    //         })['state'];
    //         let optArr = [];
    //         if (streamLargeStatus !== 'active' && streamSmallStatus !== 'active') {
    //           // 判断视频按钮是否off
    //           optArr.push('VIDEO_OFF');
    //         } else {
    //           optArr.push('VIDEO_ON');
    //         }
    //         if (audioStatus !== 'active') {
    //           // 判断音频按钮是否off
    //           optArr.push('AUDIO_OFF');
    //         } else {
    //           optArr.push('AUDIO_ON');
    //         }
    //         if (flag) {
    //           // @ts-ignore
    //           if (!tempCurrentUser.entered) {
    //             // @ts-ignore
    //             refreshUser(tempAuth.roomId);
    //           } else {
    //             chnageUserListInfo(userId, optArr, false);
    //           }
    //         } else {
    //           // @ts-ignore
    //           refreshUser(tempAuth.roomId);
    //         }
    //       }
    //       let dom = document.getElementById(`video-item-${userId}`); // @ts-ignore
    //       console.log('previewUser', previewUser);
    //       console.log('userId', userId);
    //       if (previewUser?.userId === userId && isShowBigVideoView && videoKey === '2') {
    //         dom = document.getElementById(`mainVideo`);
    //       }
    //       console.log(webrtc, 'webrtc');
    //       // @ts-ignore
    //       setTimeout(() => {
    //         let displayRes = webrtc.setDisplayRemoteVideo(userId, dom, 1);
    //       }, 0);
    //       // setRefreshFlag(Date.now());
    //     })
    //     .catch((err) => {
    //       console.log('订阅失败', err);
    //     });
    // });
  }
  function onLeave() {
    // @ts-ignore
    webrtc.on('user-left', (user) => {
      // @ts-ignore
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
        //关闭视频列表
        setIsShowBigVideoView(false);
        setVideoKey('1');
        setIsShowVideoList(false);
      } else {
        // message.warning(`${leaveUser.name} 离开通话`);
      }
    });
    // @ts-ignore
    // webrtc.on('onLeave', (data) => {
    //   // @ts-ignore
    //   if (previewUser.userId === data.userId) {
    //     setPreviewUser({});
    //   }
    //   console.log('leave');
    //   let tempUserList = onLineUserList.filter((item) => item.userId != data.userId);
    //   let leaveUser = onLineUserList.filter((item) => item.userId == data.userId)[0];
    //   dispatch.videoCall.setOnLineUserList({
    //     type: 'RESET_ALL',
    //     data: JSON.parse(JSON.stringify(tempUserList)),
    //   });
    //   //如果离开的是主持人，那么这个视频列表页面就关闭
    //   if (leaveUser.identity) {
    //     message.warning(`${leaveUser.name} 离开通话，会议结束`);
    //     RtcProvider.dispose();
    //     //关闭视频列表
    //     setIsShowBigVideoView(false);
    //     setVideoKey('1');
    //     setIsShowVideoList(false);
    //   } else {
    //     message.warning(`${leaveUser.name} 离开通话`);
    //   }
    // });
  }
  function preview(userInfo) {
    zoom().then((res) => {
      console.log(userInfo, 'userInfo');

      if (userInfo.userId?.includes(currentUser.id)) {
        console.log('预览mainVideo');
        let cameraTrack = previewVido;
        setTimeout(() => {
          previewUser.video && cameraTrack.play(`#mainVideo`);
          // userInfo.video &&
          //   webrtc // @ts-ignore
          //     .startPreview(document.getElementById(`mainVideo`))
          //     .then(() => {})
          //     .catch((err) => {
          //       // message.error('预览失败');
          //     });
        }, 0);
      } else {
        console.log('预览vido');

        setTimeout(() => {
          // userInfo.video && // @ts-ignore
          //   webrtc.setDisplayRemoteVideo(userInfo.userId, document.getElementById(`mainVideo`), 1);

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
  const AUDIO_OFF = async (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'AUDIO_OFF',
      data: {
        userId: info.userId,
        roomId,
        operatorId: currentUser.id,
      },
    }); // @ts-ignore
    if (previewUser.userId === info.userId) {
      setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, audio: false })));
    }
    // 操作自己
    if (info.userId?.includes(currentUser.id)) {
      // @ts-ignore
      webrtc.configLocalAudioPublish = false; // @ts-ignore

      let cameraTrack = previewVido;
      let micTrack = previewAudio;
      micTrack.setMuted(true);
      // micTrack.stop();

      // webrtc.publish([cameraTrack, micTrack]).then(
      //   (res) => {
      //     // @ts-ignore
      //     isSend && socket.send(sendMessage);
      //     setRefreshFlag(Date.now());
      //   },
      //   (err) => {},
      // );
    } else {
      // @ts-ignore
      isSend && socket.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };
  const AUDIO_ON = (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'AUDIO_ON',
      data: {
        userId: info.userId,
        roomId,
        optUserId: currentUser.id,
      },
    }); // @ts-ignore
    if (previewUser.userId === info.userId) {
      setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, audio: true })));
    }
    // 操作自己
    if (info.userId?.includes(currentUser.id)) {
      // @ts-ignore
      webrtc.configLocalAudioPublish = true; // @ts-ignore

      let cameraTrack = previewVido;
      let micTrack = previewAudio;
      micTrack.setMuted(false);
      // micTrack.play();

      // webrtc.publish([cameraTrack, micTrack]).then(
      //   (res) => {
      //     // @ts-ignore
      //     isSend && socket.send(sendMessage);
      //     setRefreshFlag(Date.now());
      //   },
      //   (err) => {},
      // );
    } else {
      // @ts-ignore
      isSend && socket.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };
  const VIDEO_OFF = async (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'VIDEO_OFF',
      data: {
        userId: info.userId,
        roomId,
        operatorId: currentUser.id,
      },
    }); // @ts-ignore
    if (previewUser.userId === info.userId) {
      setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, video: false })));
    }
    // 操作自己
    if (info.userId?.includes(currentUser.id)) {
      // @ts-ignore
      webrtc.configLocalCameraPublish = false; // @ts-ignore

      let cameraTrack = previewVido;
      cameraTrack.setMuted(true);
      let micTrack = previewAudio;

      // webrtc.publish([cameraTrack, micTrack]).then(
      //   (res) => {
      //     // @ts-ignore
      //     isSend && socket.send(sendMessage);
      //     setRefreshFlag(Date.now());
      //   },
      //   (err) => {},
      // );
      // webrtc // @ts-ignore
      //   .stopPreview()
      //   .then((res) => {
      //     console.log('关闭本地预览成功');
      //     webrtc.muteLocalCamera(true); //关闭本地视频采集
      //     setRefreshFlag(Date.now());
      //   })
      //   .catch((err) => {
      //     console.log('关闭本地预览失败');
      //   });
    } else {
      // @ts-ignore
      isSend && socket.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };

  const VIDEO_ON = async (info, isSend) => {
    let sendMessage = JSON.stringify({
      event: 'VIDEO_ON',
      data: {
        userId: info.userId,
        roomId: info.roomId,
        operatorId: currentUser.id,
      },
    }); // @ts-ignore
    if (previewUser.userId === info.userId && isShowBigVideoView && videoKey === '2') {
      console.log(preview, 'previewUser');
      setTimeout(() => {
        setPreviewUser(JSON.parse(JSON.stringify({ ...previewUser, video: true })));
      }, 0);
    }
    // 操作自己
    if (info.userId?.includes(currentUser.id)) {
      // @ts-ignore
      webrtc.configLocalCameraPublish = true;
      // @ts-ignore
      console.log('自己操作自己走发布流程', sendMessage);
      console.log('previewUser', previewUser);
      console.log('info', info);

      let cameraTrack = previewVido;
      if (Object.keys(cameraTrack).length === 0) {
        // let cameraTrack = {};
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
        // 麦克风轨道
        const micTrack = await DingRTC.createMicrophoneAudioTrack();

        webrtc.publish([cameraTrack, micTrack]).then(
          (res) => {
            // @ts-ignore
            isSend && socket.send(sendMessage);
            setRefreshFlag(Date.now());
          },
          (err) => {},
        );
      } else {
        cameraTrack.setMuted(false);
      }

      if (previewUser?.userId === info.userId && isShowBigVideoView && videoKey === '2') {
        // webrtc // @ts-ignore
        //   .startPreview(document.getElementById(`mainVideo`))
        //   .then(() => {
        //     console.log('预览成功');
        //     setRefreshFlag(Date.now());
        //   })
        //   .catch((err) => {
        //     // message.error('预览失败');
        //   });
        // DingRTC.createCameraVideoTrack({
        //   frameRate: 15,
        //   dimension: 'VD_1280x720',
        // })
        //   .then((res) => {
        //     res.play(`#mainVideo`);
        //   })
        //   .finally(() => {
        //     // setRefreshFlag(Date.now());
        //   });
      } else {
        console.log(
          document.getElementById(`video-item-${info.userId}`),
          'document.getElementById(`video-item-${userId}`)',
        );
        cameraTrack.play(`#video-item-${info.userId}`);
        setRefreshFlag(Date.now());
        // 摄像头轨道
        // let cameraTrack = previewVido;
        // if (Object.keys(cameraTrack).length === 0) {
        //   // let cameraTrack = {};
        //   await DingRTC.createCameraVideoTrack({
        //     frameRate: 15,
        //     dimension: 'VD_1280x720',
        //   })
        //     .then((res) => {
        //       res.play(`#video-item-${info.userId}`);
        //       cameraTrack = res;
        //     })
        //     .catch((err) => {
        //       console.log('err', err);
        //     });
        //   // 麦克风轨道
        //   const micTrack = await DingRTC.createMicrophoneAudioTrack();

        //   webrtc.publish([cameraTrack, micTrack]).then(
        //     (res) => {
        //       // @ts-ignore
        //       isSend && socket.send(sendMessage);
        //       setRefreshFlag(Date.now());
        //     },
        //     (err) => {},
        //   );
        // }

        // webrtc // @ts-ignore
        //   .startPreview(document.getElementById(`video-item-${info.userId}`))
        //   .then(() => {
        //     console.log('预览成功');
        //     setRefreshFlag(Date.now());
        //   })
        //   .catch((err) => {
        //     // message.error('预览失败');
        //   });
      }
    } else {
      console.log('previewUser', previewUser);
      console.log('info', info);
      if (previewUser.userId === info.userId && isShowBigVideoView && videoKey === '2') {
        console.log(info.userId);
        console.log(document.getElementById(`mainVideo`));
        // @ts-ignore
        webrtc.setDisplayRemoteVideo(info.userId, document.getElementById(`mainVideo`), 1);
        // setRefreshFlag(Date.now());
      } else {
        console.log(
          document.getElementById(`video-item-${info.userId}`),
          'document.getElementById(`video-item-${info.userId}`)',
        );
        setTimeout(() => {
          // webrtc.setDisplayRemoteVideo(
          //   info.userId,
          //   document.getElementById(`video-item-${info.userId}`),
          //   1,
          // );
        }, 0);
        // @ts-ignore

        console.log('走这个流层了嘛', refreshFlag);

        setRefreshFlag(Date.now());
      }
      // @ts-ignore
      isSend && socket?.send(sendMessage);
      setRefreshFlag(Date.now());
    }
  };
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
        // callback([info]);
        refreshUser(tempAuth.roomId);
      }
    });
  };
  /**
   * @description 挂断某用户
   * @param info 用户信息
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
            //自己操作自己
            if (tempAuth?.userId?.includes(info.userId)) {
              dispatch.videoCall.setOnLineUserList({
                type: 'RESET_ALL',
                data: {
                  data: [],
                },
              });
              socket.close();
              RtcProvider.dispose();
              //关闭视频列表
              setIsShowVideoList(false);
              return;
            } else {
              // refreshUser(tempAuth?.roomId);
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
  const hangup = () => {};
  const optFun = {
    preview, //  大屏预览
    hangup, // 挂断
    AUDIO_OFF, // 音频关闭
    AUDIO_ON, // 音频开启
    VIDEO_OFF, // 视频关闭
    VIDEO_ON, // 视频开启
    recall, // 视频重连
    OFF_LINE, // 挂断某个用户
  };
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
  const optHandle = (userInfo, type) => {
    if (type === 'preview') {
      console.log(type, userInfo);
      optFun[type](userInfo);
    } else {
      setCurrent(userInfo);
      chnageUserListInfo(userInfo.userId, [type], true);
    }
  };
  const onMessage = () => {
    console.log('--message步骤--');
    // @ts-ignore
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
        message.warning('会议已结束'); // @ts-ignore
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
        // console.log('1111');
        // setRefreshFlag(Date.now());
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

  const closeWs = () => {
    // @ts-ignore
    // socket.onclose = () => {};
  };
  async function zoom() {
    console.log(isShowBigVideoView, videoKey, previewUser);

    if (previewUser.userId?.includes(currentUser.id) && isShowBigVideoView && videoKey == '2') {
      console.log(
        document.getElementById(`video-item-${previewUser.userId}`),
        'document.getElementById(`video-item-${previewUser.userId}`)',
      );

      let cameraTrack = previewVido;
      previewUser.video && cameraTrack.play(`#video-item-${previewUser.userId}`);
      // webrtc // @ts-ignore
      //   .startPreview(document.getElementById(`video-item-${previewUser.userId}`))
      //   .then(() => {
      //     Promise.resolve();
      //   })
      //   .catch((err) => {
      //     message.error('预览失败');
      //   });
    } else {
      console.log(
        document.getElementById(`video-item-${previewUser.userId}`),
        'document.getElementById(`video-item-${previewUser.userId}`)',
      );
      setTimeout(() => {
        // let res = webrtc.setDisplayRemoteVideo(
        //   previewUser.userId,
        //   document.getElementById(`video-item-${previewUser.userId}`),
        //   1,
        // );
        Promise.resolve();
      }, 0);
      // @ts-ignore

      // setPreviewUser('');
    }
  }
  useEffect(() => {
    if (socket && onLineUserList.length > 1) {
      onMessage();
      // closeWs();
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

  // useEffect(() => {
  //   getUserAppId();
  // }, []);
  return (
    <>
      <div className={styles.container}>
        {!isRmptPlanning && <Header />}
        {!isShowBigVideoView ? (
          <>
            {/* <Overview /> */}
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
                  {/* <div
                    id="aabbcc"
                    style={{
                      width: '200px',
                      height: '100px',
                      border: '3px solid #000',
                    }}
                  ></div> */}
                  {curTab === '1' && !isShowVideoList ? (
                    //记者列表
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
                      //视频列表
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
              {/*侧边栏*/}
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
          //大屏视频列表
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
