import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from '@/store';
import { useInitialState } from '@/.xylib';
import { SearchOutlined } from '@ant-design/icons';
import defaultIcon from '@/assets/images/largeScreen/defaultIcon.png';
import { Input, Button, Table, message, Spin } from 'antd';
import api from '@/services';
import styles from './index.module.scss';
import { getAppId } from '@/services/online';

const ReporterList = (props) => {
  const { setIsShowReporterList } = props;
  const { currentUser } = useInitialState();
  const { roomId, joinParams, onLineUserList } = useSelector((state) => state.videoCall);
  const dispatch = useDispatch();
  const [selectedRows, setSelectedRows] = useState([]);
  const [reporterList, setReporterList] = useState();
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [appInfo, setAppInfo] = useState({}); //用户信息app
  //判断视频列表是否已经存在列表中的记者
  const isInviteUser = (row) => {
    const arr = onLineUserList?.filter((item) => {
      return item.userId?.includes(row.userId);
    });
    console.log(arr);
    if (arr?.length > 0) {
      return true;
    } else {
      return false;
    }
  };
  //获取用户appId
  // const getUserAppId = () => {
  //   api.online
  //     .getAppId({
  //       lesseeId: currentUser.lesseeId,
  //       moduleCode: 'CED',
  //     })
  //     .then((res) => {
  //       if (res.status === 200) {
  //         setAppInfo(res.data);
  //       }
  //     });
  // };
  //邀请某位记者
  const inviteUser = (row) => {
    console.log('userItemrowrow', row);
    //用户信息
    let userList = [
      {
        // getuiId: row?.getuiId || row.deviceToken,
        icon: row.userPortrait,
        identity: 0,
        name: row.userName,
        userId: `${row.userId}`,
        // userSourceId: row.userId,
      },
    ];
    const tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    console.log(tempAuth, 'tempAuth');
    const params = {
      // alert: '邀请您视频通话',
      // appId: appInfo?.appId || '',
      // componentStr: '',
      // connectionPushRequest: {
      //   callType: 2,
      //   hostId: tempAuth?.userId.replace('admin-c_', 'admin-'),
      //   icon: currentUser.headImg,
      //   liveTitle: '',
      //   reporterId: '',
      //   roomId: tempAuth?.roomId,
      //   singleCall: 0,
      //   startDate: '',
      // },
      // packageStr: '',
      // title: '',
      roomId: tempAuth?.roomId,
      // userInfoList: [
      //   {
      //     clientId: row?.getuiId || row.deviceToken,
      //     userId: `${row?.userId || row?.id}`,
      //     userOriginalId: row?.userId || row?.id,
      //     identity: 0,
      //     name: row.userName,
      //   },
      // ],
      userList,
    };

    api.online.callCultureUser({ ...params }).then((res) => {
      if (res.status === 200) {
        console.log('userItemd', userList);
        dispatch.videoCall.setOnLineUserList({
          type: 'CONNECT_USER',
          data: {
            data: userList,
            isInvitation: true,
          },
        });
        setIsShowReporterList(false);
      } else {
        message.warning(res.msg);
      }
    });
  };
  const getOnlineReport = async (value) => {
    const res = await api.online.getOnlineReport({
      keyword: value.keyword,
      pageNum: value.pageNum,
      pageSize: 20,
    });
    if (res.code === 0) {
      setReporterList(res.data.list || []);
      setTotal(res.data.total);
    } else {
      message.error(res.msg);
    }
  };
  const columns = [
    {
      key: 'userName',
      dataIndex: 'userName',
      render: (_, row) => {
        return (
          <div className={styles.personnelListItem}>
            <div className={styles.personnelListItemIcon}>
              <img src={row?.userPortrait || defaultIcon} alt="" width={50} height={50} />
            </div>
            <div className={styles.personnelListItemInfo}>
              <span style={{ fontSize: '16px', fontWeight: '600' }}>{row?.userName}</span>
              <span>{row?.userPhone}</span>
            </div>
          </div>
        );
      },
    },
    {
      width: '20%',
      render: (text, row) => (
        <>
          {row?.online && !isInviteUser(row) ? (
            <a
              className={styles.inviteBtn}
              onClick={() => {
                inviteUser(row);
              }}
            >
              邀请
            </a>
          ) : (
            <span className={styles.inviteBtnFalse}>邀请</span>
          )}
        </>
      ),
    },
  ];

  //一键选择
  const handleSelectAll = () => {
    if (selectedRows.length < 1) {
      message.warning('请选择记者加入会议');
      return;
    }
    const tempAuth = JSON.parse(localStorage.getItem('joinParams'));
    let userList = selectedRows.map((item) => {
      return {
        // getuiId: item.getuiId,
        icon: item.userPortrait,
        identity: 0,
        name: item.userName,
        userId: `${item.userId}`,
        // userSourceId: item.userId,
      };
    });
    // let userInfoList = selectedRows.map((item) => {
    //   return {
    //     clientId: item.getuiId,
    //     userId: `${item.userId}`,
    //     userOriginalId: item.userId,
    //     identity: 0,
    //     name: item.userName,
    //   };
    // });
    const params = {
      // alert: '邀请您视频通话',
      // appId: appInfo?.appId || '',
      // componentStr: '',
      // connectionPushRequest: {
      //   callType: 2,
      //   hostId: tempAuth?.userId.replace('admin-c_', 'admin-'),
      //   icon: currentUser.headImg,
      //   liveTitle: '',
      //   reporterId: '',
      //   roomId: tempAuth?.roomId,
      //   singleCall: 0,
      //   startDate: '',
      // },
      // packageStr: '',
      // title: '',
      roomId: tempAuth?.roomId,
      // userInfoList,
      userList,
    };
    api.online.callCultureUser({ ...params }).then((res) => {
      if (res.status === 200) {
        console.log('userItemd', userList);
        dispatch.videoCall.setOnLineUserList({
          type: 'CONNECT_USER',
          data: {
            data: userList,
            isInvitation: true,
          },
        });
        setIsShowReporterList(false);
      } else {
        message.warning(res.msg);
      }
    });
  };
  const getCheckboxProps = (record) => {
    return { disabled: !record?.online || isInviteUser(record) };
  };
  const rowSelection = {
    getCheckboxProps,
    selectedRows,
    onChange: (selectedKeys, selectedRows) => {
      setSelectedRows(selectedRows);
    },
  };
  useEffect(() => {
    getOnlineReport({ pageNum: 1, pageSize: 20 });
    // getUserAppId();
  }, []);
  return (
    <div>
      <div className={styles.typeSearch}>
        <Input
          placeholder="输入姓名/手机号搜索"
          value={keyword}
          onPressEnter={() => {
            getOnlineReport({ pageNum: 1, pageSize: 20, keyword });
          }}
          prefix={
            <SearchOutlined
              style={{ border: 'none', fontSize: '.20rem' }}
              onClick={(e) => {
                getOnlineReport({ pageNum: 1, pageSize: 20, keyword });
              }}
            />
          }
          bordered={false}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <Button
          type="primary"
          shape="round"
          onClick={() => {
            handleSelectAll();
          }}
        >
          一键邀请
        </Button>
      </div>
      {reporterList ? (
        <Table
          rowKey={'userId'}
          showHeader={false}
          rowSelection={{
            type: 'checkbox',
            ...rowSelection,
          }}
          columns={columns}
          dataSource={reporterList}
          scroll={{ x: 400, y: 450 }}
          pagination={{
            showSizeChanger: false,
            showQuickJumper: false,
            defaultCurrent: 1,
            total,
            pageSize: 20,
            onChange: (page, pageSize) => {
              getOnlineReport({ pageNum: page, pageSize: 20, state: 1, keyword });
            },
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '200px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Spin />
        </div>
      )}
    </div>
  );
};

export default ReporterList;
