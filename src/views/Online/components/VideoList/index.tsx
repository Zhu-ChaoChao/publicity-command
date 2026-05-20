import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Modal, Button, message } from 'antd';
import { CompressOutlined, UserOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from '@/store';

import stopCall from '@/assets/images/largeScreen/stopCall.png';
import InviteReporterList from '../InviteReporterList'; //邀请记者列表
import VideoItem from '../VideoItem'; //单个视频模块
import { useInitialState } from '@/.xylib';

import api from '@/services';
import styles from './index.module.scss';
function VideoList(props) {
  const dispatch = useDispatch();
  const { currentUser } = useInitialState();
  const {
    refreshUser,
    getAllUser,
    current,
    refreshFlag,
    optHandle,
    localUser,
    setIsShowVideoList,
    setIsShowBigVideoView,
    isShowVideoList,
    onLineUserList,
    closeRoomHandle,
    refreshVideoList,
  } = props;
  const [isShowReporterList, setIsShowReporterList] = useState(false); //是否显示记者列表
  console.log(onLineUserList, 'onLineUserList');

  useEffect(() => {
    onLineUserList.map((item) => {
      if (item.video && !item.isInvitation) {
        optHandle(item, 'VIDEO_ON');
      }
    });
  }, [onLineUserList]);
  useEffect(() => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    if (tempAuth?.roomId) {
      refreshUser(tempAuth?.roomId);
    }
  }, [JSON.parse(localStorage.getItem('joinParams'))?.roomId, isShowVideoList]);
  return (
    <div className={styles.videoList}>
      <div className={styles.videoHeader}>
        <span
          className={styles.backConnentPrompt}
          onClick={() => {
            setIsShowVideoList(false);
          }}
        >
          <ArrowLeftOutlined style={{ marginRight: '.10rem' }} />
          返回
        </span>
        <div>
          <span
            className={styles.backConnentPrompt}
            onClick={() => {
              let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
              if (tempAuth?.isHost == 1) {
                setIsShowReporterList(true);
              } else {
                message.warning('非主持人无法邀请记者');
              }
            }}
            style={{ marginRight: '.12rem' }}
          >
            <UserOutlined style={{ marginRight: '.12rem' }} />
            邀请记者
          </span>
          <span
            className={styles.extendConnentPrompt}
            onClick={() => {
              setIsShowBigVideoView(true);
            }}
          >
            <CompressOutlined />
          </span>
        </div>
        <Modal
          title="人员列表"
          open={isShowReporterList}
          onCancel={() => {
            setIsShowReporterList(false);
          }}
          width={500}
          destroyOnClose
          footer={null}
        >
          <InviteReporterList setIsShowReporterList={setIsShowReporterList} />
        </Modal>
      </div>
      <div className={styles.videoList_content}>
        {onLineUserList &&
          onLineUserList.map((item, index) => {
            return (
              <VideoItem
                refreshFlag={refreshFlag}
                isShowVideoList={isShowVideoList}
                previewUser={{}} //没有大屏预览传空
                userInfo={item}
                getAllUser={getAllUser}
                localUser={localUser}
                handle={optHandle}
                key={`${item.userId}`}
                isPreview={item.userId === current.userId}
              />
            );
          })}
      </div>
      <div className={styles.videoList_footer}>
        <Button
          type="primary"
          shape="round"
          style={{ height: '.6rem' }}
          onClick={() => {
            closeRoomHandle();
          }}
        >
          <img src={stopCall} />
          结束通话
        </Button>
      </div>
    </div>
  );
}

export default VideoList;
