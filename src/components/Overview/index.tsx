import React, { useState, useEffect } from 'react';
import styles from './index.module.scss';
import { UpOutlined } from '@ant-design/icons';
import overview from '@/assets/images/header/overview.png';
import api from '@/services';

const Overview = () => {
  const [isRetract, setIsRetract] = useState(true);
  const [info, setInfo] = useState([]);

  useEffect(() => {
    api.online.getReportStatics().then((res) => {
      if (res.code === 0) {
        let arr = [{ sort: 1, type: '类型', day: '今日创建', month: '本月创建' }];
        res.data.forEach((item, index) => {
          let obj = {
            sort: index + 2,
            type: item.name,
            day: item.todayCount,
            month: item.monthCount,
          };
          arr.push(obj);
        });
        setInfo(arr);
      }
    });
  }, []);

  return (
    <>
      {isRetract ? (
        <div className={styles.overviewRetractBox} onClick={() => setIsRetract(false)}>
          <img src={overview} alt="" />
          <div style={{ marginLeft: '7px' }}>数据总览</div>
        </div>
      ) : (
        <div className={styles.overviewExpandBox}>
          <div className={styles.overviewExpandHeader} onClick={() => setIsRetract(true)}>
            <div style={{ marginLeft: '10px' }}>数据总览</div>
            <div className={styles.overviewExpandIcon}>
              <UpOutlined />
            </div>
          </div>
          <div className={styles.overviewExpandContent}>
            {info.map((item) => (
              <div
                className={styles.overviewExpandContentItem}
                style={{ color: item.sort === 1 ? '#9EA8B8' : '' }}
              >
                <div className={styles.overviewExpandContentType}>{item.type}</div>
                <div className={styles.overviewExpandContentDay}>{item.day}</div>
                <div className={styles.overviewExpandContentMonth}>{item.month}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Overview;
