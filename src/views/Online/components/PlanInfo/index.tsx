import React, { useEffect, useState } from 'react';
import moment from 'moment';
import { Descriptions, Progress, Spin } from 'antd';
import GlobalInfo from '@/utils/GlobalInfo';
import api from '@/services';
import styles from './index.module.scss';
const PlanInfo = (props) => {
  const { planInfo } = props;
  const [info, setInfo] = useState({});
  console.log('planInfo', planInfo);
  const getPlanInfo = async () => {
    const res = await api.online.getTaskDetail({ id: planInfo.id });
    if (res.code == 200) {
      setInfo(res.data);
    }
  };
  useEffect(() => {
    getPlanInfo();
  }, [planInfo]);
  return (
    <>
      {info?.id ? (
        <div className={styles.taskBox}>
          <div className={styles.taskInfo}>
            <Descriptions title={info?.projectName}>
              <Descriptions.Item label="下发人">{info?.publisherName}</Descriptions.Item>
              <Descriptions.Item label="下发时间">
                {moment(info?.publishTime).format('YYYY.MM.DD')}
              </Descriptions.Item>
              <Descriptions.Item label="策划时间">
                {moment(info?.beginTime).format('YYYY.MM.DD')} -{' '}
                {moment(info?.endTime).format('YYYY.MM.DD')}
              </Descriptions.Item>
              <Descriptions.Item label="关联策划">{info?.planningTitle}</Descriptions.Item>
            </Descriptions>
          </div>
          <div className={styles.taskContent}>
            <div className={styles.taskTitle}>任务内容</div>
            <div className={styles.taskText}>
              {info?.number > 0 && info?.planningLevel == 'center' && (
                <div style={{ color: '#999999' }}>编号{info?.number}子任务</div>
              )}
              <div>{info?.content}</div>
            </div>
          </div>
          <div className={styles.taskProgress}>
            <div className={styles.taskTitle}>任务进度</div>
            <div className={styles.taskProgress}>
              {info?.executors?.map((item) => {
                return (
                  <div className={styles.progressItem}>
                    <div className={styles.taskUser}>{item.executorName}</div>
                    <Progress
                      percent={
                        item.completedQuantity
                          ? ((item.completedQuantity / item.completeQuantity) * 100).toFixed(1)
                          : 0
                      }
                      strokeColor={
                        GlobalInfo.currentUser?.id == item?.executorId ? '#ffd446' : '#7caffb'
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            width: '100%',
            height: '420px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Spin />
        </div>
      )}
    </>
  );
};

export default PlanInfo;
