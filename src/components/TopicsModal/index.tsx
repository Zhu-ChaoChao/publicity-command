import React, { useEffect, useState } from 'react';
import { Modal, Spin, message } from 'antd';
import text from '@/assets/images/map/text.png';
import pic from '@/assets/images/map/pic.png';
import video from '@/assets/images/map/video.png';
import live from '@/assets/images/map/live.png';
import api from '@/services';
import styles from './index.module.scss';

const TopicsModal = (props) => {
  const { visible, setVisible, topicId, taskId } = props;
  const [info, setInfo] = useState<any>({}); // 采访安排详情
  const [spinning, setSpinning] = useState<any>({});

  useEffect(() => {
    setSpinning(true);
    const formData = new FormData();
    formData.append('topicId', topicId);
    formData.append('taskId', taskId);
    api.online
      .topicsInfo(formData)
      .then((res) => {
        if (res.code === 0) {
          setInfo(res.data);
        } else message.warning(res.msg || res.message);
      })
      .finally(() => setSpinning(false));
  }, []);

  return (
    <Modal
      title="选题详情"
      open={visible}
      bodyStyle={{ overflow: 'auto', maxHeight: '500px' }}
      onCancel={() => setVisible(false)}
      footer={null}
      width={600}
      destroyOnClose
    >
      <Spin spinning={spinning}>
        <div className={styles.topicBox}>
          <div className={styles.topicDep}>{info?.type === 1 ? '部门选题' : '中心选题'}</div>
          <div className={styles.topicTitle}>{info?.title}</div>
          <div>{info?.description}</div>
          <div className={styles.topicTime}>
            {info?.begintime} ～ {info?.endtime}
          </div>
          <div className={styles.topicInterview}>
            {info?.planVoList?.map((item, index) => (
              <>
                <div className={styles.topicInterviewTitle}>
                  采访安排{index + 1} - {item.taskName}
                </div>
                <div className={styles.topicInterviewItem}>
                  <div className={styles.topicInterviewInfo}>
                    <span
                      className={styles.topicInterviewState}
                      style={{
                        color: item?.state === 1 ? '#fff' : '#003CA0',
                        background: item?.state === 1 ? '#FF8000' : '#fff',
                      }}
                    >
                      {item?.state === 0 ? '待采访' : item?.state === 1 ? '采访中' : '已完成'}
                    </span>
                    <span style={{ margin: '0 8px' }}>{item?.times}</span>
                    <span>{item?.executorName}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <img
                      src={
                        item.executorType == 1
                          ? text
                          : item.executorType == 2
                          ? pic
                          : item.executorType == 3
                          ? video
                          : live
                      }
                      style={{ marginRight: '3px' }}
                    />
                    {item.executorType == 1
                      ? '文字'
                      : item.executorType == 2
                      ? '图片'
                      : item.executorType == 3
                      ? '视频'
                      : '直播'}
                    记者
                  </div>
                </div>
              </>
            ))}
          </div>
        </div>
      </Spin>
    </Modal>
  );
};

export default TopicsModal;
