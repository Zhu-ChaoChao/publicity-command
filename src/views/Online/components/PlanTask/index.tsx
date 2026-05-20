import React, { useState, useEffect } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import { Input, Select, Collapse, Space, Pagination, Progress, Modal } from 'antd';
import fontImg from '@/assets/images/Interview/font.png';
import imageImg from '@/assets/images/Interview/image.png';
import broadcastImg from '@/assets/images/Interview/broadcast.png';
import videoImg from '@/assets/images/Interview/video.png';
import moment from 'moment';
import GlobalInfo from '@/utils/GlobalInfo';
import PlanInfo from '../PlanInfo';
import styles from './index.module.scss';
import api from '@/services';
import TopicsModal from '@/components/TopicsModal';
import InterviewDetailModal from '@/components/InterviewDetailModal';

const { Panel } = Collapse;

const PlanTask = (props) => {
  const { setLocationData, setActiveItem, getReporterDetail, getReporterInfo } = props;
  console.log('currentUser', GlobalInfo.currentUser);
  const [interviewData, setInterviewData] = useState([]); //采访列表
  const [interviewDetailVisible, setInterviewDetailVisible] = useState<any>(false); // 采访安排弹窗
  const [detailId, setDetailId] = useState<any>(''); // 采访安排id
  const [keywords, setkeywords] = useState('');
  const [range, setRange] = useState('');
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [nowAddress, setNowAddress] = useState(); //当前点击的记者图片显示黄色
  const [topicId, setTopicId] = useState(''); // 选题id
  const [taskId, setTaskId] = useState(''); // 记者id
  const [topicVisible, setTopicVisible] = useState(false); // 选题弹窗
  const [infoOpen, setInfoOpen] = useState(false); //策划任务详情
  const [currentInfo, setCurrentInfo] = useState({});
  const getInterviewPage = async (value) => {
    const res = await api.online.getTasks({
      pageNum: value.pageNum,
      pageSize: value.pageSize,
      keywords: value.keywords,
      level: value.range,
    });
    console.log(res);
    if (res.code == 200) {
      setTotal(res.total);
      setInterviewData(res?.results || []);
      let newList = [];
      res?.results.forEach((item) => {
        item?.executors?.forEach((itm) => {
          let ids = newList?.map((im) => im?.executorId);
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
  const searchkeywords = (e) => {
    setkeywords(e.target.value);
    getInterviewPage({ pageNum: 1, pageSize: 20, keywords: e.target.value, range });
  };
  //下拉筛选
  const searchSelect = (value) => {
    getInterviewPage({ pageNum: 1, pageSize: 20, keywords, range: value });
  };
  //分页
  const onPagination = (value) => {
    setPageNum(() => value);
    getInterviewPage({ pageNum: value, pageSize: 20, keywords, range });
  };
  //定位
  const onClickLocation = (sonItem) => {
    setNowAddress(sonItem?.executorId);
    setActiveItem(sonItem || {});
    getReporterDetail(sonItem.executorId);
    getReporterInfo(sonItem.executorId);
  };

  return (
    <div className={styles.interviewBox}>
      <div className={styles.interviewHeader}>
        <SearchOutlined className={styles.interviewIcon} />
        <Input
          placeholder="请输入任务内容或子项标题搜索"
          onPressEnter={searchkeywords}
          bordered={false}
        />
        <Select
          value={range}
          onChange={(value) => {
            setRange(value);
            searchSelect(value);
          }}
          bordered={false}
          options={[
            { value: '', label: '全部' },
            { value: 'center', label: '中心' },
            { value: 'dept', label: '部门' },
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
                  <div
                    className={styles.paneHeaderBody}
                    onClick={() => {
                      setInfoOpen(true);
                      setCurrentInfo(item);
                    }}
                  >
                    <div className={styles.planTop}>
                      <div className={styles.planType}>
                        {item?.planningLevel == 'center' ? '中心' : '部门'}
                      </div>
                      <div className={styles.planType} style={{ color: '#7299fc' }}>
                        {/* {item?.deptName} */}
                        项目交付中心的
                      </div>
                      <div className={styles.planTitle}>{item?.projectName}</div>
                    </div>
                    <div className={styles.planCenter}>
                      <div className={styles.planTime}>
                        {item?.beginTime && moment(item?.beginTime).format('YYYY.MM.DD')} -{' '}
                        {item?.endTime && moment(item?.endTime).format('YYYY.MM.DD')}
                      </div>
                      <div className={styles.planProgress}>
                        完成度：{item?.planningCompletionDegree}
                      </div>
                    </div>
                    <div className={styles.planText}>{item?.planningDescribe}</div>
                  </div>
                }
                key={index}
              >
                <div className={styles.paneContentBody}>
                  {item.executors?.length > 0 ? (
                    item.executors.map((sonItem, index) => {
                      return (
                        <div className={styles.paneContentText} key={sonItem.id}>
                          <div>
                            <span className={styles.sonItemName} style={{ marginLeft: '.14rem' }}>
                              {sonItem?.executorName}
                            </span>
                          </div>
                          <Progress
                            percent={
                              sonItem.completedQuantity
                                ? (
                                    (sonItem.completedQuantity / sonItem.completeQuantity) *
                                    100
                                  ).toFixed(1)
                                : 0
                            }
                            showInfo={false}
                            type="line"
                            trailColor="#2e3c4e"
                            strokeColor={
                              GlobalInfo.currentUser?.id == sonItem?.executorId
                                ? '#ffd446'
                                : '#7caffb'
                            }
                          />
                          <Space>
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
                    })
                  ) : (
                    <>暂无记者～</>
                  )}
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
      <Modal
        title="任务详情"
        open={infoOpen}
        onCancel={() => {
          setInfoOpen(false);
        }}
        footer={[]}
        width={860}
        destroyOnClose
      >
        <PlanInfo planInfo={{ id: currentInfo?.taskId }} />
      </Modal>
    </div>
  );
};

export default PlanTask;
