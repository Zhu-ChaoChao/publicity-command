import React, { useState, useEffect } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import { Input, Select, Collapse, Space, Pagination } from 'antd';
import fontImg from '@/assets/images/Interview/font.png';
import imageImg from '@/assets/images/Interview/image.png';
import broadcastImg from '@/assets/images/Interview/broadcast.png';
import videoImg from '@/assets/images/Interview/video.png';
import styles from './index.module.scss';
import api from '@/services';
import TopicsModal from '@/components/TopicsModal';
import InterviewDetailModal from '@/components/InterviewDetailModal';

const { Panel } = Collapse;

const Interview = (props) => {
  const { setLocationData, setActiveItem, getReporterDetail } = props;
  const [interviewData, setInterviewData] = useState([]); //采访列表
  const [interviewDetailVisible, setInterviewDetailVisible] = useState<any>(false); // 采访安排弹窗
  const [detailId, setDetailId] = useState<any>(''); // 采访安排id
  const [keyword, setKeyword] = useState('');
  const [range, setRange] = useState('0');
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [nowAddress, setNowAddress] = useState(); //当前点击的记者图片显示黄色
  const [topicId, setTopicId] = useState(''); // 选题id
  const [taskId, setTaskId] = useState(''); // 记者id
  const [topicVisible, setTopicVisible] = useState(false); // 选题弹窗

  const getInterviewPage = async (value) => {
    const res = await api.online.interviewPage({
      pageNum: value.pageNum,
      pageSize: value.pageSize,
      keyword: value.keyword,
      range: value.range,
    });
    if (res.code == 0) {
      setTotal(res.data.total);
      setInterviewData(res?.data?.list || []);
      let newList = [];
      res?.data?.list?.forEach((item) => {
        item?.plans?.forEach((itm) => {
          let ids = newList.map((im) => im?.executorId);
          if (itm?.executorId && ids.indexOf(itm?.executorId) === -1) {
            newList.push(itm);
          }
        });
      });
      setLocationData(newList);
    }
  };
  useEffect(() => {
    getInterviewPage({ pageNum: 1, pageSize: 20 });
  }, []);

  //搜索关键词
  const searchKeyword = (e) => {
    setKeyword(e.target.value);
    getInterviewPage({ pageNum: 1, pageSize: 20, keyword: e.target.value, range });
  };
  //下拉筛选
  const searchSelect = (value) => {
    getInterviewPage({ pageNum: 1, pageSize: 20, keyword, range: value });
  };
  //分页
  const onPagination = (value) => {
    setPageNum(value);
    getInterviewPage({ pageNum, pageSize: 20, keyword, range: value });
  };
  //定位
  const onClickLocation = (sonItem) => {
    setNowAddress(sonItem?.executorId);
    setActiveItem(sonItem);
    getReporterDetail(sonItem.executorId);
  };

  return (
    <div className={styles.interviewBox}>
      <div className={styles.interviewHeader}>
        <SearchOutlined className={styles.interviewIcon} />
        <Input placeholder="输入采访安排名称搜索" onPressEnter={searchKeyword} bordered={false} />
        <Select
          value={range}
          onChange={(value) => {
            setRange(value);
            searchSelect(value);
          }}
          bordered={false}
          options={[
            { value: '0', label: '全部' },
            { value: '1', label: '今日' },
            { value: '2', label: '明日' },
          ]}
        />
      </div>
      <div className={styles.interviewContent}>
        <Collapse
          bordered={false}
          defaultActiveKey={[0]}
          ghost
          collapsible="icon"
          style={{ padding: '.1rem' }}
        >
          {interviewData?.map((item, index) => {
            return (
              <Panel
                style={{ borderBottom: '1px solid #4e5f75' }}
                header={
                  <div className={styles.paneHeaderBody}>
                    <span
                      className={styles.title}
                      onClick={() => {
                        setInterviewDetailVisible(true);
                        setDetailId(item?.id);
                      }}
                    >
                      {item.title}
                    </span>
                    {item.topicTitle && (
                      <span
                        className={styles.selectTopic}
                        onClick={() => {
                          if (item?.topicsId) {
                            setTopicId(item?.topicsId);
                            setTaskId(item?.id);
                            setTopicVisible(true);
                          }
                        }}
                      >
                        关联选题：{item.topicTitle}
                      </span>
                    )}
                  </div>
                }
                key={index}
              >
                <div className={styles.paneContentBody}>
                  {item.plans?.length > 0 &&
                    item.plans.map((sonItem, index) => {
                      return (
                        <div className={styles.paneContentText} key={sonItem.id}>
                          <div>
                            <span
                              className={styles.paneContentStatus}
                              style={{
                                backgroundColor:
                                  sonItem.state == 0
                                    ? '#4f5d74'
                                    : sonItem.state == 1
                                    ? '#ff8000'
                                    : '#12d196',
                                fontSize: '.16rem',
                              }}
                            >
                              {sonItem.state == 0
                                ? '待采访'
                                : sonItem.state == 1
                                ? '采访中'
                                : '已完成'}
                            </span>
                            <span style={{ marginLeft: '.14rem' }}>{sonItem.executorName}</span>
                          </div>
                          <Space>
                            <span style={{ display: 'flex', alignItems: 'center' }}>
                              <img
                                src={
                                  sonItem.executorType == 1
                                    ? fontImg
                                    : sonItem.executorType == 2
                                    ? imageImg
                                    : sonItem.executorType == 3
                                    ? videoImg
                                    : broadcastImg
                                }
                                style={{
                                  width: '.18rem',
                                  height: '.18rem',
                                  marginRight: '.06rem',
                                }}
                              />
                              {sonItem.executorType == 1
                                ? '文字记者'
                                : sonItem.executorType == 2
                                ? '图片记者'
                                : sonItem.executorType == 3
                                ? '摄像记者'
                                : '直播记者'}
                            </span>
                            <span>
                              {sonItem.latitude ? (
                                <img
                                  src={
                                    nowAddress == sonItem.executorId
                                      ? require('@/assets/images/Interview/u_addressNow.png')
                                      : require('@/assets/images/Interview/u_addressTrue.png')
                                  }
                                  style={{
                                    width: '.35rem',
                                    height: '.35rem',
                                    marginLeft: '.14rem',
                                  }}
                                  onClick={() => onClickLocation(sonItem)}
                                />
                              ) : (
                                <img
                                  src={require('@/assets/images/largeScreen/u_addressFalse.png')}
                                  style={{
                                    width: '.35rem',
                                    height: '.35rem',
                                    marginLeft: '.14rem',
                                  }}
                                />
                              )}
                            </span>
                          </Space>
                        </div>
                      );
                    })}
                </div>
              </Panel>
            );
          })}
        </Collapse>
      </div>

      {Boolean(total) && (
        <div className={styles.footerPageview}>
          <Pagination
            size="small"
            current={pageNum}
            total={total}
            pageSize={20}
            showQuickJumper={false}
            showSizeChanger={false}
            onChange={(value) => {
              onPagination(value);
            }}
          />
        </div>
      )}
      {interviewDetailVisible && (
        <InterviewDetailModal
          visible={interviewDetailVisible}
          setVisible={setInterviewDetailVisible}
          id={detailId}
        />
      )}
      {topicVisible && (
        <TopicsModal
          visible={topicVisible}
          setVisible={setTopicVisible}
          topicId={topicId}
          taskId={taskId}
        />
      )}
    </div>
  );
};

export default Interview;
