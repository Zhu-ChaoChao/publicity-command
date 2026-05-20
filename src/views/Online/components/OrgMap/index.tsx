import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router';
import { Modal } from 'antd';
import moment from 'moment';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Map, Markers } from 'react-amap';
import styles from './index.module.scss';
import unMarker from '@/assets/map/litterMap.png';
import activeMarker from '@/assets/map/activeMap.png';
import defaultImg from '@/assets/images/map/defaultImg.png';
import mapVideo from '@/assets/images/map/mapVideo.png';
import mapCard from '@/assets/images/map/mapCard.png';
import mapDown from '@/assets/images/map/mapDown.png';
import mapUp from '@/assets/images/map/mapUp.png';
import onLineNow from '@/assets/images/largeScreen/callNow.png';
import TopicsModal from '@/components/TopicsModal';
import PlanInfo from '../PlanInfo';
import { CloudUtils } from 'cloud-xinyi';
import { color } from 'echarts';

const AppKey = 'b6208ea12c5b6da4dd1eaf583dbea95d'; //娟姐的账号申请的key

const OrgMap = (props) => {
  let { list, item, reporterInfo, reporterObj, inviteUser, onLineUserList, isShowVideoList } =
    props;
  const history = useHistory();

  const { map_center } = CloudUtils.getQuery(history.location.search);
  const [makeList, setMakeList] = useState([]); //地图定位显示点列表
  const [center, setCenter] = useState<any>({}); //地图中心点
  const [active, setActive] = useState<any>({}); //选中的站点
  const [showCardDetail, setShowCardDetail] = useState(false); // 展示地图上的采访安排
  const [addressText, setAddressText] = useState('');
  const [topicId, setTopicId] = useState(''); // 选题id
  const [taskId, setTaskId] = useState(''); // 记者id
  const [topicVisible, setTopicVisible] = useState(false); // 选题弹窗
  const [infoOpen, setInfoOpen] = useState(false); //策划任务详情
  const [currentInfo, setCurrentInfo] = useState({}); //当前选择的策划任务
  const trafficWay = ['其他', '派车', '来车', '公交', '地铁 ', '摩的', '自驾', '出租车', '跟随'];
  const [openScroll, setOpenScroll] = useState(true); //当前选择的策划任务
  //判断视频列表是否已经存在列表中的记者
  const isInviteUser = (row) => {
    console.log(row);

    const arr = onLineUserList?.filter((item) => {
      return item.userId?.includes(row.userId || row.id);
    });
    console.log(arr);
    if (arr?.length > 0) {
      return true;
    } else {
      return false;
    }
  };
  const getAddress = (lng, lat) => {
    if (!lat || !lng) {
      setAddressText('');
      return;
    }
    new AMap.plugin('AMap.Geocoder', () => {
      const geocoder = new AMap.Geocoder({
        city: '全国',
      });
      let lnglat = [lat, lng];
      let addressDetail = '';
      geocoder.getAddress(lnglat, (status, result) => {
        if (status === 'complete' && result.regeocode) {
          addressDetail = result.regeocode.formattedAddress;
          setAddressText(addressDetail);
        }
      });
    });
  };
  useEffect(() => {
    console.log('刷新页面');
  }, [isShowVideoList, onLineUserList]);
  // 自定义地图点样式
  const renderMarkerFn = (extData) => {
    const { position } = extData;
    const markerStyle = {
      width: '30px',
      height: '30px',
    };
    const activeStyle = {
      width: '50px',
      height: '50px',
    };

    if (position) {
      return (
        <div>
          {position.id === active?.id && item?.latitude && (
            <div className={styles.tooltip} style={{ top: showCardDetail ? '-180px' : '-6px' }}>
              <div className={styles.cardBox}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardUser}>
                    <img src={reporterInfo?.headimg || defaultImg} className={styles.cardUserImg} />
                    <div>
                      <div className={styles.cardUserName}>{reporterInfo?.username}</div>
                      <div className={styles.cardUserTel}>
                        <span style={{ marginRight: '8px' }}>{reporterInfo?.telephone}</span>
                        <span>{reporterInfo?.deptName}</span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.cardMapVideo}>
                    {isInviteUser(reporterInfo) ? (
                      <img src={onLineNow} width={30} height={30} />
                    ) : (
                      <img
                        src={mapVideo}
                        onClick={() => {
                          // console.log(reporterInfo, 'reporterInfo');
                          // return;
                          inviteUser(reporterInfo);
                        }}
                      />
                    )}
                  </div>
                </div>
                <div className={styles.cardContent}>
                  <img src={mapCard} className={styles.cardContentMap} />
                  {addressText || '暂无位置'}
                </div>
                {/* <div
                  className={styles.planBox}
                  style={{ maxHeight: '400px', minHeight: '140px', overflow: 'auto' }}
                >
                  {reporterObj?.planTaskList?.length > 0 ? (
                    <>
                      {!showCardDetail ? (
                        <div className={styles.planItem}>
                          <div className={styles.planTop}>
                            <div className={styles.planType}>
                              {reporterObj?.planTaskList[0].planningLevel == 'center'
                                ? '中心'
                                : '部门'}
                            </div>
                            <div className={styles.planTitle}>
                              {reporterObj?.planTaskList[0].projectName}
                            </div>
                          </div>
                          <div className={styles.planCenter}>
                            <div className={styles.planTime}>
                              {reporterObj?.planTaskList[0]?.beginTime &&
                                moment(reporterObj?.planTaskList[0]?.beginTime).format(
                                  'YYYY.MM.DD',
                                )}{' '}
                              -{' '}
                              {reporterObj?.planTaskList[0]?.endTime &&
                                moment(reporterObj?.planTaskList[0]?.endTime).format('YYYY.MM.DD')}
                            </div>
                            <div className={styles.planProgress}>
                              完成度：{reporterObj?.planTaskList[0].completionDegree}%
                            </div>
                          </div>
                          <div
                            className={styles.planFooter}
                            onClick={() => {
                              setInfoOpen(true);
                              setCurrentInfo(reporterObj?.planTaskList[0]);
                            }}
                          >
                            <p className={styles.planInfo}>
                              {reporterObj?.planTaskList[0].taskContent}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          {reporterObj?.planTaskList.map((item, index) => {
                            return (
                              <div className={styles.planItem} key={index}>
                                <div className={styles.planTop}>
                                  <div className={styles.planType}>
                                    {item.planningLevel == 'center' ? '中心' : '部门'}
                                  </div>
                                  <div className={styles.planTitle}>{item.projectName}</div>
                                </div>
                                <div className={styles.planCenter}>
                                  <div className={styles.planTime}>
                                    {item?.beginTime &&
                                      moment(item?.beginTime).format('YYYY.MM.DD')}{' '}
                                    - {item?.endTime && moment(item?.endTime).format('YYYY.MM.DD')}
                                  </div>
                                  <div className={styles.planProgress}>
                                    完成度：{item.completionDegree}%
                                  </div>
                                </div>
                                <div
                                  className={styles.planFooter}
                                  onClick={() => {
                                    setInfoOpen(true);
                                    setCurrentInfo(item);
                                  }}
                                >
                                  <p className={styles.planInfo}>{item.taskContent}</p>
                                </div>
                              </div>
                            );
                          })}
                        </>
                      )}
                    </>
                  ) : (
                    <div className={styles.cardNoList}>暂无策划任务...</div>
                  )}
                </div>
                {reporterObj?.planTaskList?.length > 1 && (
                  <div
                    className={styles.cardBottomDown}
                    onClick={() => {
                      if (reporterObj?.planTaskList?.length > 0) {
                        setShowCardDetail(!showCardDetail);
                      }
                    }}
                  >
                    <div className={styles.tipBox}>
                      <InfoCircleOutlined style={{ fontSize: 14, marginRight: '5px' }} />
                      {showCardDetail ? '收起卡片后可滑动地图' : '展开卡片后可查看全部'}
                    </div>
                    {showCardDetail ? (
                      <img
                        onClick={() => {
                          setOpenScroll(true);
                        }}
                        src={mapUp}
                      />
                    ) : (
                      <img
                        onClick={() => {
                          setOpenScroll(false);
                        }}
                        src={mapDown}
                      />
                    )}
                  </div>
                )} */}
              </div>
            </div>
          )}

          <img
            style={position.id === active?.id && item?.latitude ? activeStyle : markerStyle}
            src={position.id === active?.id && item?.latitude ? activeMarker : unMarker}
          />
        </div>
      );
    }
  };

  useEffect(() => {
    if (list?.length > 0) {
      let arr = list?.map((item) => ({
        position: {
          longitude: Number(item?.longitude),
          latitude: Number(item?.latitude),
          id: item.userId || item?.applicantId || item?.executorId,
        },
      }));
      setMakeList(arr);
    } else {
      if (map_center) {
        let center = map_center.split(',');
        setCenter({
          lat: center[1] || 38.9,
          lng: center[0] || 115.85,
        });
      }
    }
  }, [list, item, showCardDetail, reporterInfo, reporterObj]); //这里监听item 是为了 动态改变地图点的样式，不然不会重新渲染地图点

  useEffect(() => {
    if (item?.latitude || !map_center) {
      let position = {
        longitude: item?.longitude ? Number(item?.longitude) : 115.85,
        latitude: item?.latitude ? Number(item?.latitude) : 38.9,
        id: item.userId || item?.applicantId || item?.executorId,
      };
      let cen = {
        lat: position?.latitude,
        lng: position?.longitude,
      };
      setActive(position);
      setCenter(cen);
      getAddress(position?.latitude, position?.longitude);
    } else {
      if (map_center) {
        let center = map_center.split(',');
        setCenter({
          lat: center[1] || 38.9,
          lng: center[0] || 115.85,
        });
      }
    }
    setShowCardDetail(false);
  }, [item]);

  return (
    <>
      <Map
        zoom={11}
        amapkey={AppKey}
        zoomEnable={openScroll}
        center={center}
        mapStyle="amap://styles/grey"
      >
        <Markers markers={makeList} render={renderMarkerFn}></Markers>
      </Map>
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
        width={800}
        destroyOnClose
      >
        <PlanInfo planInfo={currentInfo} />
      </Modal>
    </>
  );
};

export default OrgMap;
