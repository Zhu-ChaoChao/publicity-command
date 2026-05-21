import React, { useMemo, useContext } from 'react';
import RtcProvider, { RtcContext } from '@/components/RtcProvider';
import styles from './index.module.scss';
import { useSelector, useDispatch } from '@/store';
import { ArrowRightOutlined, DownOutlined } from '@ant-design/icons';
import { Dropdown, Menu } from 'antd';
import defaultImg from '@/assets/images/map/defaultImg.png';
import { useInitialState } from '@/.xylib';
import api from '@/services';

const Header = () => {
  const { currentUser } = useInitialState();
  const dispatch = useDispatch();
  const { socket } = useContext(RtcContext);
  const closeRoomHandle = () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    if (tempAuth?.isHost == 1) {
      console.log(tempAuth, 'tempAuth');
      api.online.closeRoom({ roomId: tempAuth?.roomId }).then((res) => {
        if (res.code === 0) {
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
          socket.close();
          RtcProvider.dispose();
        }
      });
    } else {
      api.online.cmsRefuse({ roomId: tempAuth?.roomId, userId: tempAuth?.userId }).then((res) => {
        if (res.code === 0) {
          localStorage.removeItem('joinParams');
          localStorage.setItem('isOnline', '0');
          socket.close();
          RtcProvider.dispose();
        }
      });
    }
  };

  const loginOut = () => {
    closeRoomHandle();
    setTimeout(() => {
      window.open(`${window.location.origin}/portal/login`, '_self');
    }, 1000);
  };

  const backStaging = () => {
    window.close();
  };

  return (
    <div className={styles.headerBox}>
      <div className={styles.headerLeft}>
        <div className={styles.headerLogoTip}>融</div>
        <div className={styles.headerLogoText}>全媒体融合平台</div>
      </div>
      <div style={{ fontSize: '18px' }}>指挥调度</div>
      <div className={styles.headerRight}>
        <div className={styles.headerStaging} onClick={backStaging}>
          <div className="header-staging-name">工作台</div>
          <ArrowRightOutlined />
        </div>
        <div className={styles.headerUser}>
          <img
            src={currentUser?.headimg || currentUser?.headImg || defaultImg}
            className={styles.headerUserImg}
          />
          <Dropdown
            overlay={
              <Menu onClick={loginOut}>
                <Menu.Item key="loginOut">退出登录</Menu.Item>
              </Menu>
            }
          >
            <span className={styles.headerUserName}>
              {currentUser?.username || currentUser?.name}
              <DownOutlined style={{ marginLeft: '5px', fontSize: '14px' }} />
            </span>
          </Dropdown>
        </div>
      </div>
    </div>
  );
};

export default Header;
