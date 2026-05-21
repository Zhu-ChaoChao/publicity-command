import React, { useEffect, useState, useMemo } from 'react';
import { message, Space } from 'antd';
import { useInitialState } from '@/.xylib';
import onVoice from '@/assets/images/largeScreen/on-voice.png';
import offVoice from '@/assets/images/largeScreen/off-voice.png';
import onVideo from '@/assets/images/largeScreen/openVideo.png';
import offVideo from '@/assets/images/largeScreen/offVideo.png';
import hangUp from '@/assets/images/largeScreen/l-hangup.png';
import defaultIcon from '@/assets/images/largeScreen/defaultIcon.png';
import ReporterList from '../InviteReporterList';
import styles from './index.module.scss';

const BigVideoItem = (props) => {
  const { currentUser } = useInitialState();
  const { previewUser, localUser, chnageUserListInfo, closeRoomHandle, nowUser, setNowUser } =
    props;
  console.log(nowUser, 'nowUser');

  const isHomeOwner = () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    return tempAuth?.isHost == 1 ? 1 : 0;
  };
  useEffect(() => {
    console.log(previewUser, 'previewUser');
    setNowUser({ ...previewUser });
  }, [previewUser]);
  return (
    <div className={styles.bigVideo_body}>
      {!nowUser?.video && nowUser?.identity != 1 && (
        <div className={styles.offvideo}>对方已关闭画面</div>
      )}

      <div
        id="mainVideo"
        className={styles.video}
        style={{ position: nowUser?.video ? 'absolute' : 'relative' }}
      />

      <div
        className={styles.connectBefor}
        style={{
          position: !nowUser?.video ? 'absolute' : 'relative',
          zIndex: !nowUser?.video ? 1 : -1,
        }}
      >
        <div className={styles.circle}>
          <img alt="" src={nowUser?.icon || defaultIcon} />
        </div>
      </div>

      <div className={styles.videoInfo}>
        <span className={styles.userName}>{nowUser?.name}</span>
        {nowUser?.userId?.includes(currentUser.id) && (
          <Space className={styles.btnStatus}>
            {nowUser?.video && (
              <img
                src={onVideo}
                alt=""
                onClick={() => {
                  chnageUserListInfo(nowUser?.userId, ['VIDEO_OFF'], true);
                }}
              />
            )}

            {!nowUser?.video && (
              <img
                src={offVideo}
                alt=""
                onClick={() => {
                  chnageUserListInfo(nowUser?.userId, ['VIDEO_ON'], true);
                }}
              />
            )}

            {nowUser?.audio && (
              <img
                src={onVoice}
                alt=""
                onClick={() => {
                  chnageUserListInfo(nowUser?.userId, ['AUDIO_OFF'], true);
                }}
              />
            )}

            {!nowUser?.audio && (
              <img
                src={offVoice}
                alt=""
                onClick={() => {
                  chnageUserListInfo(nowUser.userId, ['AUDIO_ON'], true);
                }}
              />
            )}
            <img
              src={hangUp}
              onClick={() => {
                closeRoomHandle(nowUser);
              }}
              alt=""
            />
          </Space>
        )}
      </div>
    </div>
  );
};

export default BigVideoItem;
