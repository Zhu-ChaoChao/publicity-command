import React, { useState, useEffect } from 'react';
import addressTrue from '@/assets/images/largeScreen/u_addressTrue.png';
import { SearchOutlined } from '@ant-design/icons';
import { Input, Divider, Button, Pagination } from 'antd';
import styles from './index.module.scss';
import api from '@/services';

const CarsList = (props) => {
  const { setLocationData, setActiveItem, getReporterDetail } = props;
  const status = { 0: '可用', 1: '维修', 2: '出车', 9: '停用' };
  const [statusList, setStatusList] = useState<any>([]);
  const [carsData, setcarsData] = useState([]);
  const [plateNumber, setPlateNumber] = useState('');
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [carStatus, setCarStatus] = useState(null);
  const [nowAddress, setNowAddress] = useState<any>({}); // 当前选中车辆数据

  // 车辆状态
  const getVehicleStatus = async () => {
    const arr = [
      { name: '全部车辆', num: 0, status: null },
      { name: '出车', num: 0, carStatus: 2 },
      { name: '可用', num: 0, carStatus: 0 },
      { name: '维修', num: 0, carStatus: 1 },
      { name: '停用', num: 0, carStatus: 9 },
    ];
    const res = await api.online.vehicleStatus();
    if (res.code == 0) {
      arr[0].num = res?.data?.totalVehicles || 0;
      arr[1].num = res?.data?.outVehicles || 0;
      arr[2].num = res?.data?.availableVehicles || 0;
      arr[3].num = res?.data?.maintenanceVehicles || 0;
      arr[4].num = res?.data?.inactiveVehicles || 0;
      setStatusList(arr);
    }
  };

  // 列表
  const getcarsPage = async (value) => {
    const res = await api.online.vehicleListsPage({
      ...value,
    });
    if (res.code == 0) {
      setTotal(res?.data?.total);
      setcarsData(res?.data?.results);
      setLocationData(res?.data?.results);
    }
  };

  useEffect(() => {
    getVehicleStatus();
    getcarsPage({ pageNum: 1, pageSize: 20 });
  }, []);

  // 搜索关键词
  const searchKeyword = (e) => {
    setPlateNumber(e.target.value);
    setPageNum(1);
    getcarsPage({ pageNum: 1, pageSize: 20, plateNumber: e.target.value, status: carStatus });
  };

  // 车辆状态
  const changeStatus = (item) => {
    setCarStatus(item.carStatus);
    getcarsPage({ pageNum: 1, pageSize: 20, plateNumber, status: item.carStatus });
  };

  // 分页
  const onPagination = (value) => {
    setPageNum(value);
    getcarsPage({ pageNum: value, pageSize: 20, plateNumber, status: carStatus });
  };

  //定位
  const onClickLocation = (item) => {
    setNowAddress(item?.applicantId);
    setActiveItem(item);
    getReporterDetail(item?.applicantId);
  };

  return (
    <div className={styles.carsBox}>
      <div className={styles.carsHeader}>
        <div className={styles.carsSearch}>
          <SearchOutlined className={styles.carsIcon} />
          <Input placeholder="输入车牌号搜索" onPressEnter={searchKeyword} bordered={false} />
        </div>
        <div className={styles.manuscriptStats}>
          {statusList.map((item, index) => (
            <>
              <div className={styles.itemStats} onClick={() => changeStatus(item)}>
                <div>{item.name}</div>
                <div className={styles.statsNum}>{item?.num || 0}</div>
              </div>
              {index < 4 && <Divider type="vertical" style={{ color: '#fff' }} />}
            </>
          ))}
        </div>
      </div>
      <div className={styles.carsContent}>
        {carsData.map((item) => (
          <div className={styles.carsInfo}>
            <div className={styles.info_left}>
              <span>{item?.plateNumber}</span>
              <span className={styles.left_carsType}>
                {item?.vehicleType === '1' ? '商务' : '轿车'}&nbsp;
                {item?.applicantName && <span>申请人：{item?.applicantName}</span>}
              </span>
            </div>
            {/* 0可用 1维修 2出车 9停用 */}
            {item.status === 2 ? (
              <span
                className={styles.info_right}
                style={{
                  backgroundColor: nowAddress === item.id ? '#ffa820' : '#546379',
                }}
                onClick={() => onClickLocation(item)}
              >
                {status[item.status]} <img src={addressTrue} />
              </span>
            ) : (
              <span style={{ color: item.status === 0 ? '#fff' : '#85909E' }}>
                {status[item.status]}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className={styles.footerPageview}>
        {Boolean(total) && (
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
            style={{ marginBottom: '0.1rem' }}
          />
        )}
        {/* <Button
          style={{ width: '2.5rem' }}
          size="small"
          shape="round"
          ghost={true}
          onClick={() =>
            window.open(`${window.location.origin}/statics/convergence-reserve-car/index.html#/`)
          }
        >
          车辆管理
        </Button> */}
      </div>
    </div>
  );
};

export default CarsList;
