import React, { useEffect, useRef, useState, useContext } from 'react';
import { useHistory } from 'react-router-dom';
import { Space, message } from 'antd';
import RtcProvider, { RtcContext } from '@/components/RtcProvider';
import { useInitialState } from '@/.xylib';

import GlobalInfo from '@/utils/GlobalInfo';
import styles from './index.module.scss';
import api from '@/services';

interface IProps {
  isShowBigVideoView: boolean;
  setIsShowBigVideoView: (boolean) => void;
}

const InviteToast = (props) => {
  const { webrtc, socket, initSocket } = useContext(RtcContext);
  const { isShowBigVideoView, setIsShowBigVideoView, setTabKey, setIsShowVideoList } = props;
  const [info, setInfo] = useState({
    userId: '94833bc840f048d49baba46604668a34',
    name: '东莞管理员',
    dept: '贵阳市实践文明中心',
    roomId: '8708303757',
  });
  const [show, setShow] = useState(false);

  const timer = useRef(null);
  const count = useRef(0);
  const history = useHistory();
  const { currentUser } = useInitialState();
  const accept = () => {
    api.online
      .getRtcAuth({
        identity: 0,
        roomId: info.roomId,
        userId: info.userId,
      })
      .then((res) => {
        if (res.status === 200) {
          let authData = res.obj;
          let appInfo = JSON.parse(localStorage.getItem('appInfo'));
          //用户信息
          let userList = [
            {
              getuiId: null,
              icon: info?.icon,
              identity: 0,
              name: info?.name,
              userId: info?.userId,
              userSourceId: info?.userId.replace('app-c_', ''),
            },
          ];

          const params = {
            alert: '邀请您视频通话',
            appId: appInfo?.appId || '',
            componentStr: '',
            connectionPushRequest: {
              callType: 2,
              hostId: authData?.userId.replace('admin-c_', 'admin-'),
              icon: currentUser.headImg,
              liveTitle: '',
              reporterId: '',
              roomId: authData?.roomId,
              singleCall: 0,
              startDate: '',
            },
            packageStr: '',
            title: '',
            roomId: info?.roomId,
            userInfoList: [
              {
                clientId: info?.getuiId,
                userId: info?.userId,
                userOriginalId: info?.userId.replace('app-c_', ''),
                identity: 0,
                name: info.userName,
              },
            ],
            userList,
          };
          api.online.callCultureUser({ ...params }).then((res) => {
            if (res.status === 200) {
              localStorage.setItem('joinParams', JSON.stringify({ ...authData, isHost: 0 }));
              localStorage.setItem('isOnline', '1');
              initSocket();
              setIsShowVideoList(true);
            } else {
              localStorage.setItem('isOnline', '0');
              message.warning('会议已经结束！');
            }
          });
          // setTimeout(() => {
          //   setIsShowBigVideoView(true);
          //   setTabKey('2');
          // }, 1000);
        } else {
          localStorage.setItem('isOnline', '0');
          message.warning('您的通话已挂断，无法加入会议！');
        }
      });
    setShow(false);
  };
  const refuse = () => {
    setShow(false);
    api.online.cmsReject({ roomId: info.roomId, userId: info.userId }).then((res) => {
      if (res.status === 200) {
        console.log('res', res);
        localStorage.removeItem('joinParams');
        if (localStorage.getItem('isOnline')) {
          localStorage.setItem('isOnline', '0');
        }
      }
    });
  };
  useEffect(() => {
    // if (timer) {
    //   clearInterval(timer.current);
    // }
    // timer.current = setInterval(() => {
    //   if (window.location.href.includes('/online/video')) {
    //     return;
    //   }
    //   api.online.getUserRoom({ userId: `c_${currentUser?.id}` }).then((res) => {
    //     if (res.code === 0) {
    //       if (!res?.data?.entered && res?.data && localStorage.getItem('isOnline') !== '1') {
    //         setShow(true);
    //         setInfo({ ...info, ...res.data });
    //       } else {
    //         setShow(false);
    //       }
    //     }
    //   });
    // }, 5000);
  }, [show]);

  return (
    <div className={styles.inviteToast} style={{ display: show ? 'block' : 'none' }}>
      <div>
        <Space size={10}>
          {info?.presenter?.icon ? (
            <div
              className={styles.userLogo}
              style={{ backgroundImage: `url(${info.presenter.icon})` }}
            ></div>
          ) : (
            <div className={styles.userLogo}></div>
          )}
          <div>
            <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.8)' }}>
              {info?.presenter?.name}（主持人）
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
              {info?.presenter?.deptName}
            </div>
          </div>
        </Space>
      </div>
      <div className={styles.optBox}>
        <div style={{ marginBottom: 14 }}>邀请你参与记者连线</div>
        <div className={styles.optBtn}>
          <div onClick={refuse}>
            <div className={`${styles.opt} ${styles.hangup}`} />
            <div>拒绝</div>
          </div>
          <div onClick={accept}>
            <div className={`${styles.opt} ${styles.accept}`} />
            <div>接听</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InviteToast;
