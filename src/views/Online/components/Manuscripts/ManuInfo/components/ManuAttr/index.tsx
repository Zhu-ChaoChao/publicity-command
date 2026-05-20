import React from 'react';
import { Descriptions, Divider } from 'antd';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
import download from 'cloud-xinyi/lib/utils/download';
import styles from './index.module.scss';

function ManuAttr(props) {
  const { info } = props;

  const downFile = (obj) => {
    window.open(`/planning/cr/downloadFile/downloadAttach?path=${obj.path}&name=${obj.name}`);
  };

  return (
    <div className={styles.attrBody}>
      <Descriptions bordered={false} column={1}>
        <Descriptions.Item label="摘要">{info?.manus?.description}</Descriptions.Item>
        <Descriptions.Item label="编辑">{info?.manus?.creator}</Descriptions.Item>
        <Descriptions.Item label="作者">{info?.manus?.editor}</Descriptions.Item>
        <Descriptions.Item label="来源">{info?.manus?.source}</Descriptions.Item>
        <Descriptions.Item label="来源地址">{info?.manus?.sourceUrl}</Descriptions.Item>
        <Descriptions.Item label="标签">{info?.manus?.tags}</Descriptions.Item>
        <Descriptions.Item label="频道">{info?.manus?.channelName}</Descriptions.Item>
        <Descriptions.Item label="部门">{info?.manus?.deptName}</Descriptions.Item>
      </Descriptions>
      <Divider></Divider>
      <Descriptions bordered={false} column={1}>
        <Descriptions.Item label="策划">
          <div className={styles.paneHeaderBody}>
            <div className={styles.planTop}>
              {info?.manus?.planTask?.planningLevel && (
                <div className={styles.planType}>
                  {info?.manus?.planTask?.planningLevel == 'center' ? '中心' : '部门'}
                </div>
              )}
              <div className={styles.planTitle}>{info?.manus?.planTask?.projectName}</div>
            </div>
            <div className={styles.planText}>{info?.manus?.planTask?.taskContent}</div>
          </div>
        </Descriptions.Item>
        <Descriptions.Item label="附件">
          <div className={styles.fileList}>
            {info?.manus?.manuscriptAccessoryList?.map((it) => {
              return (
                <div className={styles.downFile}>
                  <span>{it.name}</span>
                  <VerticalAlignBottomOutlined
                    style={{ color: '#0a3f98', fontSize: '16px' }}
                    onClick={() => {
                      downFile(it);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </Descriptions.Item>
      </Descriptions>
    </div>
  );
}

export default ManuAttr;
