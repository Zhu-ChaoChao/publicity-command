import React, { useContext, useEffect, useState, useRef, useMemo } from 'react';
import { message, Space } from 'antd';
import { useSelector, useDispatch } from '@/store';
import { RtcContext } from '@/components/RtcProvider';
import { useInitialState } from '@/.xylib';
import onVoice from '@/assets/images/largeScreen/on-voice.png';
import offVoice from '@/assets/images/largeScreen/off-voice.png';
import u_offVoice from '@/assets/images/largeScreen/u-off-voice.png'; //用户关闭自己声音
import u_offVideo from '@/assets/images/largeScreen/u-off-video.png'; //用户关闭自己画面
import onVideo from '@/assets/images/largeScreen/openVideo.png';
import offVideo from '@/assets/images/largeScreen/offVideo.png';
import hangUp from '@/assets/images/largeScreen/l-hangup.png';
import defaultIcon from '@/assets/images/largeScreen/defaultIcon.png';
import debounce from 'lodash/debounce';

import styles from './index.module.scss';

const VideoItem = (props) => {
  const {
    nowUser,
    tabKey,
    isShowBigVideoView,
    isShowBigVideoViewgetAllUser,
    previewUser,
    userInfo,
    localUser,
    handle,
    isShowVideoList,
    refreshFlag,
    getAllUser,
  } = props;
  const { audioFlowParams, videoFlowParams } = useSelector((state) => state.videoCall);
  const [showIcon, setShowIcon] = useState(false);
  const { webrtc, socket } = useContext(RtcContext);
  const { currentUser } = useInitialState();
  const [callStatusText, setCallStatusText] = useState('');
  let isHomeOwner = JSON.parse(localStorage.getItem('joinParams'))?.isHost == 1 ? 1 : 0;
  const timer = useRef<any>();
  console.log(userInfo, nowUser, 'userInfo测试受邀人员进入后状态是否更新');

  // 房主
  // const isHomeOwner = useMemo(() => {
  //   let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
  //   return tempAuth?.isHost == 1 ? 1 : 0;
  // }, []);
  //用来判断是否显示视频隐藏头像
  const isShowVideo = () => {
    if (
      (userInfo?.video && previewUser?.userId !== userInfo?.userId) ||
      (isShowVideoList && userInfo?.video) ||
      (isShowBigVideoView && userInfo?.video)
    )
      return true;

    return false;
  };
  //用来是否显示头像隐藏视频
  const isShowHeadimg = () => {
    if (isShowBigVideoView && tabKey === '2') {
      if (
        !userInfo?.video ||
        previewUser?.userId === userInfo?.userId ||
        ((isShowVideoList || isShowBigVideoView) && !userInfo?.video) ||
        !userInfo?.entered
      )
        return true;

      return false;
    } else {
      if (
        !userInfo?.video ||
        ((isShowVideoList || isShowBigVideoView) && !userInfo?.video) ||
        !userInfo?.entered
      )
        return true;

      return false;
    }
  };
  const startLocalVideo = () => {
    console.log(
      document.getElementById(`video-item-${userInfo.userId}`),
      'document.getElementById(`video-item-${userInfo.userId}`)',
    );
    handle(userInfo, 'VIDEO_ON');

    // webrtc // @ts-ignore
    //   .startPreview(document.getElementById(`video-item-${userInfo.userId}`))
    //   .then(() => {
    //     console.log('预览成功');
    //   })
    //   .catch((err) => {
    //     // message.error('预览失败');
    //     console.error(err);
    //   });
  };
  const isCalling = () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    console.log('refreshFlag', isHomeOwner);
    if (!isHomeOwner) {
      return;
    }
    timer.current = setInterval(() => {
      if (userInfo?.status === 2) {
        // setCallStatusText('已拒绝');
        // timer?.current && clearInterval(timer.current);
      } else {
        if (
          new Date().getTime() - (userInfo?.dialledTimeout || 0) > 60 * 1000 &&
          !userInfo.entered
        ) {
          let sendMessage = JSON.stringify({
            event: 'CONNECTION_TIMEOUT',
            data: {
              userId: userInfo.userId,
              roomId: userInfo.roomId,
              optUserId: currentUser.id,
            },
          });
          setCallStatusText('超时未接通');
          socket?.send(sendMessage);
          if (!userInfo?.userId?.includes(currentUser.id)) {
            message.warning(`${userInfo?.name}超时未接通`);
          }
          setTimeout(() => {
            getAllUser(tempAuth?.roomId);
          }, 2000);

          timer?.current && clearInterval(timer.current);
        } else if (!userInfo.entered) {
          console.log('邀请中');
          setCallStatusText('邀请中...');
        } else if (userInfo.entered) {
          setCallStatusText('');
        }
      }
    }, 1000);
  };
  useEffect(() => {
    console.log('refreshFlag', refreshFlag, userInfo?.entered);
    isCalling();
    if (userInfo.userId.includes('admin')) {
      console.log('userInfo', userInfo);
    }
    return () => {
      clearInterval(timer.current);
    };
  }, [refreshFlag, userInfo?.entered]);

  useEffect(() => {
    if (webrtc) {
      if (userInfo.userId.endsWith(`${currentUser.id}`)) {
        userInfo.video && startLocalVideo();
      } else {
        console.log(userInfo);
        let domId = `video-item-${userInfo?.userId}`;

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
              item?.flowInfo?.play(`#${domId}`);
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
              item?.flowInfo?.play(`#${domId}`);
            }
          });
        }
      }
    }
  }, [webrtc, userInfo?.identity]);
  // useEffect(() => {
  //   console.log('刷新组件');
  //   let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
  //   let owner = tempAuth?.isHost == 1 ? 1 : 0;
  //   setIsHomeOwner(owner);
  // }, [refreshFlag]);
  return (
    <div
      className={styles.videoItem_body}
      onMouseOver={() => {
        if (userInfo?.userId?.includes(currentUser.id) || isHomeOwner) {
          setShowIcon(true);
        }
      }}
      onMouseLeave={() => {
        if (userInfo?.userId?.includes(currentUser.id) || isHomeOwner) {
          setShowIcon(false);
        }
      }}
      // onDoubleClick={() => {
      //   if (userInfo?.status == 3 && !isShowVideoList) {
      //     handle(userInfo, 'preview');
      //   }
      //   if (userInfo?.userId?.includes(currentUser.id)) {
      //     let audioArr = [];
      //     audioFlowParams.forEach((item) => {
      //       let ids = audioArr.map((itm) => itm.userId);
      //       let num = ids.indexOf(item.userId);
      //       if (num === -1) {
      //         audioArr.push(item);
      //       } else {
      //         audioArr.splice(num, 1);
      //         audioArr.push(item);
      //       }
      //     });

      //     if (audioArr.length) {
      //       audioArr.forEach((item) => {
      //         if (item.userId === nowUser.userId) {
      //           item.flowInfo.play(`#video-item-${nowUser.userId}`);
      //         }
      //       });
      //     }

      //     let videoArr = [];
      //     videoFlowParams.forEach((item) => {
      //       let ids = videoArr.map((itm) => itm.userId);
      //       let num = ids.indexOf(item.userId);
      //       if (num === -1) {
      //         videoArr.push(item);
      //       } else {
      //         videoArr.splice(num, 1);
      //         videoArr.push(item);
      //       }
      //     });

      //     if (videoArr.length) {
      //       videoArr.forEach((item) => {
      //         if (item.userId === nowUser.userId) {
      //           item.flowInfo.play(`#video-item-${nowUser.userId}`);
      //         }
      //       });
      //     }
      //   }
      // }}
    >
      {/* 视频连接状态 */}
      {callStatusText && userInfo?.identity != 1 && (
        <div className={styles.connectStatus}>{callStatusText}</div>
      )}

      {/* 视频显示模块 */}
      <div
        id={`video-item-${userInfo?.userId}`}
        className={styles.video}
        style={{
          position: isShowVideo() ? 'absolute' : 'relative',
          left: 0,
          zIndex: isShowVideo() ? 1 : -1,
        }}
      />
      <div
        className={styles.connectBefor}
        style={{
          position: isShowHeadimg() ? 'absolute' : 'relative',
          top: 0,
          zIndex: isShowHeadimg() ? 0 : -1,
        }}
      >
        {/* 关闭视频显示蒙层，主持人和自身不显示 */}
        {userInfo?.identity != 1 &&
          userInfo?.entered &&
          !userInfo?.userId.includes(currentUser.id) &&
          nowUser?.userId !== userInfo?.userId && (
            <div className={styles.offvideo}>对方已关闭画面</div>
          )}
        <div className={styles.circle}>
          <img alt="" src={userInfo?.icon || defaultIcon} />
        </div>
      </div>

      {/* 底部信息 */}
      <div className={styles.videoInfo}>
        <span className={styles.userName}>{userInfo?.name}</span>
        {showIcon && (
          <Space className={styles.btnStatus}>
            {userInfo?.video && userInfo?.status == 3 && (
              <img
                src={onVideo}
                alt=""
                onClick={() => {
                  // if (userInfo?.userId?.includes(currentUser.id) || isHomeOwner) {
                  handle(userInfo, 'VIDEO_OFF');

                  // let sendMessage = JSON.stringify({
                  //   event: 'VIDEO_OFF',
                  //   data: {
                  //     userId: userInfo.userId,
                  //     roomId: userInfo.roomId,
                  //   },
                  // });
                  // socket.send(sendMessage);
                  // }
                }}
              />
            )}
            {!userInfo?.video && userInfo?.status == 3 && (
              <img
                src={offVideo}
                alt=""
                onClick={() => {
                  // if (userInfo?.userId?.includes(currentUser.id)) {
                  handle(userInfo, 'VIDEO_ON');

                  // let sendMessage = JSON.stringify({
                  //   event: 'VIDEO_ON',
                  //   data: {
                  //     userId: userInfo.userId,
                  //     roomId: userInfo.roomId,
                  //   },
                  // });
                  // socket.send(sendMessage);
                  // }
                }}
              />
            )}
            {userInfo?.audio && userInfo?.status == 3 && (
              <img
                src={onVoice}
                alt=""
                onClick={() => {
                  // if (userInfo?.userId?.includes(currentUser.id) || isHomeOwner) {
                  handle(userInfo, 'AUDIO_OFF');

                  // let sendMessage = JSON.stringify({
                  //   event: 'AUDIO_OFF',
                  //   data: {
                  //     userId: userInfo.userId,
                  //     roomId: userInfo.roomId,
                  //   },
                  // });
                  // socket.send(sendMessage);
                  // }
                }}
              />
            )}
            {!userInfo?.audio && userInfo?.status == 3 && (
              <img
                src={offVoice}
                alt=""
                onClick={() => {
                  // if (userInfo?.userId?.includes(currentUser.id)) {
                  handle(userInfo, 'AUDIO_ON');

                  // let sendMessage = JSON.stringify({
                  //   event: 'AUDIO_ON',
                  //   data: {
                  //     userId: userInfo.userId,
                  //     roomId: userInfo.roomId,
                  //   },
                  // });
                  // socket.send(sendMessage);
                  // }
                }}
              />
            )}
            {userInfo?.identity != 1 && (
              <img
                src={hangUp}
                alt=""
                onClick={() => {
                  // if (userInfo?.userId?.includes(currentUser.id) || isHomeOwner) {
                  handle(userInfo, 'OFF_LINE');
                  // }
                }}
              />
            )}
          </Space>
        )}
      </div>
    </div>
  );
};
export default VideoItem;
