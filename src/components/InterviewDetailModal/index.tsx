import React, { useEffect, useState } from 'react';
import moment from 'moment';
import { Modal, Spin, message } from 'antd';
import grayFont from '@/assets/images/Interview/grayFont.png';
import grayImage from '@/assets/images/Interview/grayImage.png';
import grayVideo from '@/assets/images/Interview/grayVideo.png';
import grayBroadcast from '@/assets/images/Interview/grayBroadcast.png';
import api from '@/services';
import styles from './index.module.scss';
import TopicsModal from '@/components/TopicsModal';

const InterviewDetailModal = (props) => {
  const { visible, setVisible, id } = props;
  const [info, setInfo] = useState<any>({});
  const [topicId, setTopicId] = useState(''); // 选题id
  const [taskId, setTaskId] = useState(''); // 记者id
  const [topicVisible, setTopicVisible] = useState(false); // 选题弹窗
  const [spinning, setSpinning] = useState(false); // 选题弹窗
  const status = ['其他', '派车', '来车', '公交', '地铁', '摩的', '自驾', '出租车', '跟随'];

  useEffect(() => {
    setSpinning(true);
    api.online
      .interviewDetail({ id })
      .then((res) => {
        if (res.code === 0) {
          setInfo(res.data);
        } else message.warning(res.msg || res.message);
      })
      .finally(() => setSpinning(false));
  }, []);

  return (
    <Modal
      title={<span style={{ color: '#bbbbb' }}>采访安排</span>}
      open={visible}
      bodyStyle={{ overflow: 'auto', maxHeight: '600px' }}
      onCancel={() => setVisible(false)}
      footer={null}
      width={600}
      destroyOnClose
    >
      <Spin spinning={spinning}>
        <div className={styles.interviewDetailBody}>
          <div className={styles.interviewDetailTitle}>{info?.title}</div>
          {info?.topicTitle && (
            <div
              className={styles.interviewDetailTopic}
              onClick={() => {
                if (info?.topicsId) {
                  setTopicId(info?.topicsId);
                  setTaskId(info?.id);
                  setTopicVisible(true);
                }
              }}
            >
              关联选题：{info?.topicTitle}
            </div>
          )}
          <div style={{ height: '500px', overflowY: 'auto' }}>
            {info.plans?.length > 0 &&
              info.plans.map((item) => {
                return (
                  <div className={styles.interviewDetailContent}>
                    <div className={styles.interviewDetailContentLeft}>
                      <span style={{ width: '100%', fontSize: '14px', color: '#a8a8a8' }}>
                        {moment(item?.times).format('MM-DD')}
                      </span>
                      <span style={{ fontSize: '20px', fontWeight: '800' }}>
                        {moment(item?.times).format('HH:mm')}
                      </span>
                    </div>
                    <div className={styles.interviewDetailContentRight}>
                      <div className={styles.paneContentText}>
                        <span style={{ display: 'flex', justifyContent: 'flex-start' }}>
                          <span style={{ fontSize: '14px', fontWeight: '600' }}>
                            {item.executorName}
                          </span>
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              color: '#a8a8a8',
                              marginLeft: '15px',
                            }}
                          >
                            <img
                              src={
                                item.executorType == 1
                                  ? grayFont
                                  : item.executorType == 2
                                  ? grayImage
                                  : item.executorType == 3
                                  ? grayVideo
                                  : grayBroadcast
                              }
                              style={{ width: '.18rem', height: '.18rem', marginRight: '.06rem' }}
                            />
                            {item.executorType == 1
                              ? '文字记者'
                              : item.executorType == 2
                              ? '图片记者'
                              : item.executorType == 3
                              ? '摄像记者'
                              : '直播记者'}
                          </span>
                        </span>
                        <>
                          <span style={{ color: '#a8a8a8' }}>
                            {status[item?.needCar || 0]}
                            {item.carNumber}
                          </span>
                        </>
                      </div>
                      <div style={{ color: '#000', marginTop: '15px' }}>{item.description}</div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
        {topicVisible && (
          <TopicsModal
            visible={topicVisible}
            setVisible={setTopicVisible}
            topicId={topicId}
            taskId={taskId}
          />
        )}
      </Spin>
    </Modal>
  );
};

export default InterviewDetailModal;
