import React, { useState, useEffect } from 'react';
import 'dayjs/locale/zh-cn';
import locale from 'antd/es/date-picker/locale/zh_CN';
import moment from 'moment';
import { SearchOutlined, RedoOutlined } from '@ant-design/icons';
import { DatePicker, Input, Divider, message, Collapse, Space, Modal, Pagination } from 'antd';
import PlanInfo from '../PlanInfo';
import ManuInfo from './ManuInfo';
import fontImg from '@/assets/images/Interview/font.png';
import imageImg from '@/assets/images/Interview/image.png';
import broadcastImg from '@/assets/images/Interview/broadcast.png';
import videoImg from '@/assets/images/Interview/video.png';
import api from '@/services';
import styles from './index.module.scss';
import TopicsModal from '@/components/TopicsModal';
import InterviewDetailModal from '@/components/InterviewDetailModal';

const { Panel } = Collapse;
const { RangePicker } = DatePicker;

const Manuscripts = (props) => {
  const { setLocationData, setActiveItem, getReporterDetail, getReporterInfo } = props;
  const status = ['初稿', '待审核', '审核中', '成品稿', '已退回'];
  const [statusList, setStatusList] = useState<any>([]);
  const [manuscriptData, setManuscriptData] = useState([]); // 稿件列表
  const [manuscriptId, setManuscriptId] = useState(''); // 稿件id
  const [activeKey, setActiveKey] = useState(''); //默认展开稿件
  const [keyword, setKeyword] = useState('');
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [nowAddress, setNowAddress] = useState(''); //当前点击的记者图片显示黄色
  const [isShowManu, setIsShowManu] = useState(false); //采访安排详情
  const [topicId, setTopicId] = useState(''); // 选题id
  const [taskId, setTaskId] = useState(''); // 记者id
  const [topicVisible, setTopicVisible] = useState(false); // 选题弹窗
  const [infoOpen, setInfoOpen] = useState(false); //策划任务详情
  const [currentInfo, setCurrentInfo] = useState({});
  const [interviewDetailVisible, setInterviewDetailVisible] = useState<any>(false); // 采访安排弹窗
  const [detailId, setDetailId] = useState<any>(''); // 采访安排id

  // 稿件状态
  const getManuStatics = async () => {
    const arr = [
      { name: '今日创建', num: 0 },
      { name: '今日提交', num: 0 },
      { name: '待审核稿件', num: 0 },
    ];
    const res = await api.online.manuStatics();
    if (res.code == 0) {
      arr[0].num = res?.data?.createCount || 0;
      arr[1].num = res?.data?.submitCount || 0;
      arr[2].num = res?.data?.examineCount || 0;
      setStatusList(arr);
    }
  };

  // 列表
  const getManuPage = async (value) => {
    const res = await api.online.manuPage({
      ...value,
    });
    if (res.code == 0) {
      setActiveKey(res?.data?.list?.[0]?.id || '');
      setTotal(res?.data?.total);
      setManuscriptData(res?.data?.list || []);
      let newList = [];
      res?.data?.list?.forEach((item) => {
        item?.authors?.forEach((itm) => {
          let ids = newList.map((im) => im?.id);
          if (itm?.id && ids.indexOf(itm?.id) === -1) {
            newList.push(itm);
          }
        });
      });
      setLocationData(newList);
    }
  };

  useEffect(() => {
    getManuStatics();
    getManuPage({ pageNum: 1, pageSize: 20 });
  }, []);

  // const showInterviewDetail = async (id) => {
  //   setIsShowInterview(true);
  //   const res = await manuscriptDetail({ id });
  //   if (res.code == 0) {
  //     setInterviewInfo(res.data);
  //     return;
  //   }
  //   message.error(res.message)
  // }

  // 日期筛选
  const changeData = (date, dateString) => {
    setStart(dateString[0]);
    setEnd(dateString[1]);
    let startTime;
    let endTime;
    if (dateString[0] && dateString[1]) {
      startTime = `${dateString[0]} 00:00:00`;
      endTime = `${dateString[1]} 23:59:59`;
    } else {
      startTime = '';
      endTime = '';
    }
    getManuPage({ pageNum: 1, pageSize: 20, keyword, start: startTime, end: endTime });
  };

  // 搜索关键词
  const searchKeyword = (e) => {
    setKeyword(e.target.value);
    setPageNum(1);
    getManuPage({ pageNum: 1, pageSize: 20, keyword: e.target.value, start, end });
  };

  // 分页
  const onPagination = (value) => {
    setPageNum(value);
    getManuPage({ pageNum: value, pageSize: 20, keyword, start, end });
  };

  // 重置
  const reset = () => {
    setPageNum(1);
    setKeyword('');
    setStart('');
    setEnd('');
    getManuPage({ pageNum: 1, pageSize: 20 });
  };

  // 定位
  const onClickLocation = (itm) => {
    setNowAddress(itm?.id);
    setActiveItem(itm);
    getReporterDetail(itm.id);
    getReporterInfo(itm.id);
  };

  return (
    <div className={styles.manuscriptBox}>
      <div className={styles.manuscriptHeader}>
        <div className={styles.manuscriptSearch}>
          <SearchOutlined className={styles.manuscriptIcon} />
          <Input
            placeholder="输入稿件名称搜索"
            value={keyword}
            onPressEnter={searchKeyword}
            bordered={false}
            onChange={(e) => {
              setKeyword(e.target.value);
            }}
          />
        </div>
        <div className={styles.manuscriptTimeSearch}>
          <RangePicker
            locale={locale}
            style={{ background: '#44556d', border: '#44556d', width: '80%' }}
            onChange={(date, dateString) => changeData(date, dateString)}
          />
          <span className={styles.resetBtn} onClick={reset}>
            <RedoOutlined style={{ marginRight: '.06rem' }} />
            重置
          </span>
        </div>
        <div className={styles.manuscriptStats}>
          {statusList.map((item, index) => (
            <>
              <div className={styles.itemStats}>
                <div>{item.name}</div>
                <div className={styles.statsNum}>{item.num}</div>
              </div>
              {index < 2 && <Divider type="vertical" style={{ color: '#fff' }} />}
            </>
          ))}
        </div>
      </div>
      <div
        className={styles.manuscriptContent}
        style={{ maxHeight: 'calc(100% - 3.2rem)', overflowY: 'auto' }}
      >
        {manuscriptData.map((item) => (
          <Collapse
            bordered={false}
            defaultActiveKey={[activeKey]}
            ghost
            collapsible="icon"
            style={{ padding: '.1rem' }}
          >
            <Panel
              key={item.id}
              style={{ borderBottom: '1px solid #4e5f75' }}
              header={
                <div className={styles.paneHeaderBody}>
                  <span
                    className={styles.title}
                    onClick={() => {
                      setIsShowManu(true);
                      setManuscriptId(item.id);
                    }}
                  >
                    {item.title}
                  </span>
                  <span className={styles.selectTopic}>
                    <span>
                      {item.creator} <span style={{ marginLeft: '.14rem' }}>{item.time}</span>
                    </span>
                    <span>
                      {item.auditProcess == 1
                        ? '一审'
                        : item.auditProcess == 2
                        ? '二审'
                        : item.auditProcess == 3
                        ? '三审'
                        : status[item.state] != '审核中'
                        ? status[item.state]
                        : '待审核'}
                    </span>
                  </span>
                </div>
              }
            >
              <div className={styles.paneContentBody}>
                {item?.authors?.length > 0 ? (
                  item?.authors?.map((itm) => (
                    <div className={styles.paneContentText}>
                      <Space>
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          <img
                            src={
                              itm?.userType?.split(',')[0] == 1
                                ? fontImg
                                : itm?.userType?.split(',')[0] == 2
                                ? imageImg
                                : itm?.userType?.split(',')[0] == 3
                                ? videoImg
                                : broadcastImg
                            }
                            style={{ width: '.18rem', height: '.18rem', marginRight: '.06rem' }}
                          />
                          {itm?.userType?.split(',')[0] == 1
                            ? '文字记者'
                            : itm?.userType?.split(',')[0] == 2
                            ? '图片记者'
                            : '视频记者'}
                        </span>
                        <span style={{ marginLeft: '.14rem' }}>{itm?.name || '测试'}</span>
                      </Space>
                      <span style={{ marginLeft: '.14rem' }}>
                        {itm.latitude ? (
                          <img
                            src={
                              nowAddress == itm.id
                                ? require('@/assets/images/Interview/u_addressNow.png')
                                : require('@/assets/images/Interview/u_addressTrue.png')
                            }
                            style={{ width: '.35rem', height: '.35rem' }}
                            onClick={() => onClickLocation(itm)}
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
                    </div>
                  ))
                ) : (
                  <span>暂无记者~</span>
                )}
              </div>
              {item?.projectName && (
                <div
                  className={styles.paneContentBox}
                  onClick={() => {
                    setInfoOpen(true);
                    setCurrentInfo(item);
                  }}
                >
                  <span className={styles.paneContentTopic}>{item?.projectName}</span>
                </div>
              )}
            </Panel>
          </Collapse>
        ))}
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
      <Modal
        title={<b>稿件详情</b>}
        open={isShowManu}
        centered
        footer={[]}
        onCancel={() => {
          setIsShowManu(false);
        }}
        width={1200}
        bodyStyle={{ maxHeight: '700px' }}
        destroyOnClose
      >
        <ManuInfo manuId={manuscriptId} setIsShowManu={setIsShowManu} />
      </Modal>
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

export default Manuscripts;
