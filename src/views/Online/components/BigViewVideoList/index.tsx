import React, { useState, useContext, useMemo, useEffect } from 'react';
import RtcProvider, { RtcContext } from '@/components/RtcProvider';
import { useSelector, useDispatch } from '@/store';
import { CompressOutlined, UserOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Space, Button, Tabs, message, Modal } from 'antd';
import InviteReporterList from '@/views/Online/components/InviteReporterList';
import VideoItem from '../VideoItem';
import BigVideoItem from '../BigVideoItem';
import stopCall from '@/assets/images/largeScreen/stopCall.png';
import PingPu from '@/assets/images/largeScreen/pingpu.png';
import HuiYi from '@/assets/images/largeScreen/huiyi.png';
import arrowLeft from '@/assets/images/largeScreen/Arrow-left.png';
import arrowRight from '@/assets/images/largeScreen/Arrow-right.png';
import styles from './index.module.scss';
const BigViewVideoList = (props) => {
  const {
    refreshFlag,
    current,
    tabKey,
    setTabKey,
    localUser,
    previewUser,
    setPreviewUser,
    chnageUserListInfo,
    closeRoomHandle,
    optHandle,
    getAllUser,
    isShowBigVideoView,
    setIsShowBigVideoView,
  } = props;
  const { webrtc, socket, initSocket } = useContext(RtcContext);
  const { onLineUserList, joinParams, roomId } = useSelector((state) => state.videoCall);
  const [isShowReporterList, setIsShowReporterList] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [nowUser, setNowUser] = useState<any>({});
  console.log(localUser, 'localUrse---------------------------------');
  console.log(onLineUserList, 'onLineUserList---------------------');

  const isHomeOwner = useMemo(() => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    return tempAuth?.isHost == 1 ? true : false;
  }, [isShowReporterList]);
  useEffect(() => {
    onLineUserList.map((item) => {
      if (item.video) {
        optHandle(item, 'VIDEO_ON');
      }
    });
  }, [onLineUserList, tabKey]);
  return (
    <div className={styles.containerBody}>
      <div className={styles.videoHeader}>
        <span
          className={styles.backConnentPrompt}
          onClick={() => {
            setIsShowBigVideoView(false);
            setTabKey('1');
          }}
        >
          <ArrowLeftOutlined style={{ marginRight: '.10rem' }} />
          返回
        </span>
        <Space>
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
          >
            <UserOutlined style={{ marginRight: '.10rem' }} />
            邀请记者
          </span>
          <span
            className={styles.extendConnentPrompt}
            onClick={() => {
              setIsShowBigVideoView(false);
              setTabKey('1');
            }}
          >
            <CompressOutlined />
          </span>
        </Space>
      </div>

      {tabKey == '1' ? (
        <div className={styles.confierenceBox}>
          <div className={styles.tilingMode}>
            {onLineUserList.length > 0 &&
              onLineUserList.map((item, index) => {
                return (
                  <VideoItem
                    tabKey={tabKey}
                    isShowBigVideoView={isShowBigVideoView}
                    getAllUser={getAllUser}
                    refreshFlag={refreshFlag}
                    previewUser={previewUser}
                    userInfo={item}
                    localUser={localUser}
                    handle={optHandle}
                    key={`${item.userId}-${index}`}
                    isPreview={item.userId === current.userId}
                  />
                );
              })}
          </div>
        </div>
      ) : (
        <div className={styles.conferenceMode}>
          <div className={styles.bigVideoShow} style={{ width: isOpen ? '78%' : '96%' }}>
            <div className={styles.bigVideo}>
              <BigVideoItem
                nowUser={nowUser}
                setNowUser={setNowUser}
                previewUser={previewUser}
                localUser={localUser}
                chnageUserListInfo={chnageUserListInfo}
                closeRoomHandle={closeRoomHandle}
              />
            </div>
          </div>
          <div className={styles.sidebar} style={{ right: isOpen ? '0rem' : '-4.8rem' }}>
            <div className={styles.videoList_content}>
              {onLineUserList?.length > 0 &&
                onLineUserList?.map((item, index) => {
                  return (
                    <VideoItem
                      nowUser={nowUser}
                      tabKey={tabKey}
                      isShowBigVideoView={isShowBigVideoView}
                      getAllUser={getAllUser}
                      refreshFlag={refreshFlag}
                      previewUser={previewUser}
                      userInfo={item}
                      localUser={localUser}
                      handle={optHandle}
                      key={`${item.userId}-${index}`}
                      isPreview={item.userId === current.userId}
                    />
                  );
                })}
            </div>

            <div
              className={styles.sidebarIsOpen}
              onClick={() => {
                setIsOpen(!isOpen);
              }}
            >
              {isOpen ? (
                <span className={styles.isOpenBtn}>
                  收 <br /> 起 <img src={arrowRight} />
                </span>
              ) : (
                <span className={styles.isOpenBtn}>
                  展<br />开<img src={arrowLeft} />
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className={styles.footer}>
        <div />
        <div>
          <Tabs
            defaultActiveKey="1"
            size="middle"
            onChange={(value) => {
              setTabKey(value);
              if (value === '2') {
                optHandle(onLineUserList?.[0], 'preview');
                setPreviewUser(onLineUserList?.[0]);
              }
            }}
            items={[
              {
                label: (
                  <span className={styles.tabsBtn}>
                    <img src={PingPu} style={{}} />
                    平铺模式
                  </span>
                ),
                key: '1',
              },
              {
                label: (
                  <span className={styles.tabsBtn}>
                    <img src={HuiYi} />
                    会议模式
                  </span>
                ),
                key: '2',
              },
            ]}
          />
        </div>
        <Button
          type="primary"
          shape="round"
          onClick={() => {
            if (isHomeOwner) {
              closeRoomHandle();
            } else {
              optHandle(localUser, 'OFF_LINE');
            }
          }}
        >
          <img src={stopCall} />
          结束通话
        </Button>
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
  );
};

export default BigViewVideoList;
