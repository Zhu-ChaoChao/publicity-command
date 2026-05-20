import React, { useState, useEffect, useContext } from 'react';
import { useSelector, useDispatch } from '@/store';
import { Select, Input, Divider, message, Collapse, Space, Modal, Pagination } from 'antd';
import RtcProvider, { RtcContext } from '@/components/RtcProvider';
import { SearchOutlined, UsergroupAddOutlined, ArrowRightOutlined } from '@ant-design/icons';
import u_addressNow from '@/assets/images/largeScreen/u_addressNow.png';
import u_addressFalse from '@/assets/images/largeScreen/u_addressFalse.png';
import u_addressTrue from '@/assets/images/largeScreen/u_addressTrue.png';
import onLine from '@/assets/images/largeScreen/videoTrue.png';
import onLineTrue from '@/assets/images/largeScreen/videoTrue.png';
import onLineFalse from '@/assets/images/largeScreen/videoFalse.png';
import onLineNow from '@/assets/images/largeScreen/callNow.png';
import stopCall from '@/assets/images/largeScreen/stopCall.png';
import { useInitialState } from '@/.xylib';
import debounce from '@/utils/debounce';
import interview_ing from '@/assets/images/largeScreen/interview_ing.png';
import interview_wait from '@/assets/images/largeScreen/interview_wait.png';
import defaultIcon from '@/assets/images/largeScreen/defaultIcon.png';
import api from '@/services';
import styles from './index.module.scss';
function Reporter(props) {
  const dispatch = useDispatch();
  const { roomId, joinParams, onLineUserList } = useSelector((state) => state.videoCall);
  const { webrtc, socket, initSocket } = useContext(RtcContext);
  const { reporterList } = useSelector((state) => state.reporter);
  const { currentUser } = useInitialState();
  let {
    setLocationData,
    setActiveItem,
    getReporterDetail,
    getReporterInfo,
    setIsShowVideoList,
    inviteUser,
  } = props;
  const [reporterNum, setReporterNum] = useState(null); //记者人数
  const [nowAddress, setNowAddress] = useState(''); //当前点击的记者图片显示黄色
  const [searchValue, setSearchValue] = useState('');
  const [state, setState] = useState('0');
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  //判断视频列表是否已经存在列表中的记者
  const isInviteUser = (row) => {
    const arr = onLineUserList?.filter((item) => {
      return item.userId?.includes(row.userId);
    });
    if (arr?.length > 0) {
      return true;
    } else {
      return false;
    }
  };
  //根据鉴权信息检查是否存在房间以及会议信息
  const getRoomInfoHandle = async () => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));

    const res = await api.online.getRoomInfo({ roomId: tempAuth.roomId });
    //房间中是否有当前记者或主持人
    const hisTempAuth = res.obj.users?.some((obj) => obj.userId === tempAuth.userId);
    if ((res.status === 200 || res.code === 0) && res.obj.users?.length > 0 && hisTempAuth) {
      dispatch.videoCall.setOnLineUserList({
        type: 'RESET_ALL',
        data: {
          data: res.obj.users,
        },
      });
    } else if (tempAuth?.isHost == 1) {
      //房间中没有当前主持人
      api.online.closeRoom({ roomId: tempAuth?.roomId }).then((ress) => {
        if (ress.status === 200 || ress.code === 0) {
          dispatch.videoCall.setOnLineUserList({
            type: 'CLEAR_ALL',
            data: {
              data: [],
            },
          });
          localStorage.removeItem('joinParams');
        } else {
          message.error(ress.message);
        }
      });
    } else {
      //房间中没有当前记者
      api.online.cmsRefuse({ roomId: tempAuth?.roomId, userId: tempAuth?.userId }).then((res) => {
        if (res.status === 200 || res.code === 0) {
          localStorage.removeItem('joinParams');
          localStorage.setItem('isOnline', '0');
          dispatch.videoCall.setOnLineUserList({
            type: 'RESET_ALL',
            data: {
              data: [],
            },
          });
          socket.close();
          RtcProvider.dispose();
        }
      });
    }
  };
  //记者列表
  const getReporter = async (value) => {
    const res = await api.online.getReporterList({
      keyword: value.keyword,
      pageNum: value.pageNum,
      pageSize: value.pageSize,
      state: value.state || 0,
    });
    if (res.status === 200) {
      //如果记者列表包含自身就过滤掉
      let reporterList = res.list?.filter((item) => item.userId !== currentUser.id);
      //把reporterList存到redux中，如果其他组件改变reporter的状态时此页面也会更新
      dispatch.reporter.setReporterList(reporterList);
      setTotal(res.total);
      console.log('setLocationData', res.list);
      setLocationData(res.list);
      // setActiveItem(currentUser || {});
      // setNowAddress(res?.list?.[0]?.userId);
      // getReporterDetail(res?.list?.[0]?.userId);
      getReporterDetail(currentUser?.id);
    }
  };
  //记者数量
  const getReporterNum = async (value) => {
    const res = await api.online.getReporterNumber({});
    if (res.code === 0 || res.status === 200) {
      setReporterNum(res.data);
    }
  };
  //搜索关键词
  const onSearch = (e) => {
    setSearchValue(e.target.value);
    getReporter({ pageNum, pageSize: 20, keyword: e.target.value, state });
  };
  //选择框
  const selectHandle = (value) => {
    setState(value);
    getReporter({ pageNum, pageSize: 20, keyword: searchValue, state: value });
  };
  //分页
  const onPagination = (value) => {
    setPageNum(value);
    getReporter({ pageNum: value, pageSize: 20, keyword: searchValue, state });
  };
  //定位
  const onClickLocation = (item) => {
    if (nowAddress == item.userId) {
      setTimeout(() => {
        setNowAddress('');
        setActiveItem({});
        getReporterDetail('');
        getReporterInfo('');
      }, 0);
    } else {
      setNowAddress(item.userId);
      setActiveItem(item || {});
      getReporterDetail(item.userId);
      getReporterInfo(item.userId);
    }
  };

  useEffect(() => {
    getReporterNum({});
    getReporter({ pageNum: 1, pageSize: 20 });
  }, []);
  useEffect(() => {
    let tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    console.log(tempAuth, 'tempAuth');
    if (tempAuth?.roomId) {
      getRoomInfoHandle();
    } else {
      dispatch.videoCall.setOnLineUserList({
        type: 'CLEAR_ALL',
        data: {
          data: [],
        },
      });
    }
  }, []);
  return (
    <div className={styles.reporterList}>
      <div
        className={styles.reporterHeader}
        style={{ height: onLineUserList?.length > 0 ? '1.8rem' : '1.2rem' }}
      >
        {onLineUserList?.length > 0 && (
          <div className={styles.showViewListEntry}>
            <span style={{ marginLeft: '.14rem' }}>
              <UsergroupAddOutlined style={{ marginRight: '.12rem' }} />
              多人连线中...
            </span>
            <span
              className={styles.intoConnentPrompt}
              onClick={() => {
                setIsShowVideoList(true);
                // setIsShowBigVideoView(true);
              }}
            >
              进入
              <ArrowRightOutlined style={{ marginLeft: '.12rem' }} />
            </span>
          </div>
        )}
        <div className={styles.reporterSearch}>
          <SearchOutlined className={styles.reporterIcon} />
          <Input
            placeholder="输入姓名/手机号搜索"
            value={searchValue}
            onPressEnter={onSearch}
            onChange={(val) => setSearchValue(val.target.value)}
            bordered={false}
          />
          <Select
            dropdownStyle={{ width: '100px' }}
            value={state}
            onChange={(value) => {
              selectHandle(value);
            }}
            bordered={false}
            options={[
              { value: '0', label: '全部' },
              { value: '1', label: '在线' },
              { value: '2', label: '离线' },
              // { value: '3', label: '待采访' },
              // { value: '4', label: '采访中' },
              // { value: '5', label: '空闲' },
            ]}
          />
        </div>

        <div className={styles.reporterSts}>
          <span>记者人数：</span>
          <span>
            <span>{reporterNum?.onlineNumber || 0}</span>
            <span>/{reporterNum?.totalNumber || 0}</span>
          </span>
        </div>
      </div>
      <div
        className={styles.reporterContent}
        style={{
          height: onLineUserList?.length > 0 ? 'calc(100% - 2.3rem)' : 'calc(100% - 1.7rem)',
        }}
      >
        {reporterList?.length > 0 &&
          reporterList.map((item, index) => {
            return (
              <div className={styles.reporterItem} key={index}>
                <div className={styles.reporterIcon}>
                  {item?.headImg ? (
                    <img src={item.headImg} width={'100%'} height={'100%'} />
                  ) : (
                    <img src={defaultIcon} width={'100%'} height={'100%'} />
                  )}
                </div>
                <div className={styles.reporterInfo}>
                  <div className={styles.reporter_name}>
                    {item?.userName}
                    {[3, 4].includes(item.state) && (
                      <img
                        style={{ marginLeft: '0.1rem' }}
                        src={item.state === 3 ? interview_wait : interview_ing}
                      />
                    )}
                    <img
                      style={{ marginLeft: '0.1rem' }}
                      src={item.voiceStatus === 1 && interview_ing}
                    />
                  </div>
                  <div className={styles.reporter_phone_dept}>
                    <span>{item?.userPhone}</span>
                    <span className={styles.reporter_deptName}>{item?.deptName}</span>
                  </div>
                </div>
                <div className={styles.online_address}>
                  {/* 视频图标 */}
                  {item.online ? (
                    <>
                      {isInviteUser(item) ? (
                        <img src={onLineNow} />
                      ) : (
                        <img
                          src={onLineTrue}
                          onClick={debounce(() => {
                            inviteUser(item);
                          }, 1000)}
                        />
                      )}
                    </>
                  ) : (
                    <img src={onLineFalse} />
                  )}

                  {/* 定位图标 */}
                  {item.latitude && item.longitude ? (
                    <img
                      src={nowAddress == item.userId ? u_addressNow : u_addressTrue}
                      onClick={() => onClickLocation(item)}
                    />
                  ) : (
                    <img src={u_addressFalse} />
                  )}
                </div>
              </div>
            );
          })}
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
    </div>
  );
}

export default Reporter;
