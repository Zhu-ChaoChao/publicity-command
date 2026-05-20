import React, { useState, useEffect } from 'react';
import { Spin, Tabs } from 'antd';
import transUrl from '@/utils/transUrl';
import ManuAttr from './components/ManuAttr';
import ManuVerson from './components/ManuVerson';
import ManuTurn from './components/ManuTurn';
import styles from './index.module.scss';
import api from '@/services';

function ManuInfo(props) {
  const { manuId } = props;
  const [tabKey, setTabKey] = useState('1');
  const [info, setInfo] = useState<any>({});
  const [spinning, setSpinning] = useState<boolean>(false);
  console.log(transUrl('/rmcb/manuscript/2024/07/19/1a9bffda64f046e4aa12bacfbd1a0ec4.mp4'));
  useEffect(() => {
    setSpinning(true);
    const formData = new FormData();
    formData.append('manuId', manuId);
    api.online
      .manuDetail(formData)
      .then((res) => {
        if (res.code === 0) {
          setInfo(res?.data);
        }
      })
      .finally(() => setSpinning(false));
  }, []);

  return (
    <Spin spinning={spinning}>
      <div className={styles.manuBody}>
        <div className={styles.manu_left}>
          <div className={styles.totalFontNum}>总字数:{info?.manus?.wordcount || 0}</div>
          <div className={styles.manuTitle}>{info?.manus?.title}</div>
          {info?.manus?.type == 1 && (
            <div
              className={styles.manuContent}
              dangerouslySetInnerHTML={{ __html: info?.manus?.editorContent }}
            ></div>
          )}
          {info?.manus?.type == 20 && (
            <div className={styles.manuContent}>
              <a href={info?.manus?.txt} target='target="_blank"'>
                {info?.manus?.txt}
              </a>
            </div>
          )}
          {info?.manus?.manuscriptAttachesList?.length > 0 && (
            <>
              {info?.manus?.type == 3 && (
                <div className={styles.manuResource}>
                  {info?.manus?.manuscriptAttachesList.map((item, index) => {
                    return <img src={transUrl(item?.path)} alt="" />;
                  })}
                </div>
              )}
              {info?.manus?.type == 4 && (
                <div className={styles.manuResource}>
                  {info?.manus?.manuscriptAttachesList.map((item, index) => {
                    return <video src={transUrl(item?.path)} controls />;
                  })}
                </div>
              )}
              {info?.manus?.type == 5 && (
                <div className={styles.manuResource}>
                  {info?.manus?.manuscriptAttachesList.map((item, index) => {
                    return <audio src={transUrl(item?.path)} controls />;
                  })}
                </div>
              )}
            </>
          )}
        </div>
        <div className={styles.manu_right}>
          <Tabs
            defaultActiveKey="1"
            accessKey={tabKey}
            centered
            items={[
              {
                key: '1',
                label: `稿件属性`,
                children: <ManuAttr info={info} />,
              },
              {
                key: '2',
                label: `版本记录`,
                children: <ManuVerson info={info?.manus} />,
              },
              {
                key: '3',
                label: `流转记录`,
                children: <ManuTurn info={info?.manus} />,
              },
            ]}
            onChange={(value) => {
              setTabKey(value);
            }}
          />
        </div>
      </div>
    </Spin>
  );
}

export default ManuInfo;
