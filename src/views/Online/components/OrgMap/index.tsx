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

const AppKey = 'b6208ea12c5b6da4dd1eaf583dbea95d';

/**
 * 地图视图，负责展示记者点位、信息卡片和连线入口。
 */
const OrgMap = (props) => {
  let { list, item, reporterInfo, reporterObj, inviteUser, onLineUserList, isShowVideoList } =
    props;
  const history = useHistory();

  const { map_center } = CloudUtils.getQuery(history.location.search);
  const [makeList, setMakeList] = useState([]);
  const [center, setCenter] = useState<any>({});
  const [active, setActive] = useState<any>({});
  const [showCardDetail, setShowCardDetail] = useState(false);
  const [addressText, setAddressText] = useState('');
  const [topicId, setTopicId] = useState('');
  const [taskId, setTaskId] = useState('');
  const [topicVisible, setTopicVisible] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [currentInfo, setCurrentInfo] = useState({});
  const trafficWay = ['其他', '派车', '来车', '公交', '地铁 ', '摩的', '自驾', '出租车', '跟随'];
  const [openScroll, setOpenScroll] = useState(true);
  /**
   * 判断记者是否已经在当前连线列表中，避免重复邀请。
   */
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
  /**
   * 根据经纬度反查地址文本，用于地图卡片展示。
   */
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

  /**
   * 渲染地图点位及其选中态卡片内容。
   */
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
  }, [list, item, showCardDetail, reporterInfo, reporterObj]);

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
