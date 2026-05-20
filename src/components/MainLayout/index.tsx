import React, { useMemo } from 'react';

import { RouteComponentProps } from 'react-router';

import { Dropdown, Layout, Menu, Breadcrumb, MenuProps } from 'antd';
import { RollbackOutlined } from '@ant-design/icons';
import RtcProvider from '@/components/RtcProvider';
import routerTree from '@/config/router/router-tree';
import { useMenuData } from '@xylib';
import { getAntdMenuData } from './utils';

const { Header, Content, Sider } = Layout;

const dropdownMenuItems: MenuProps['items'] = [
  {
    label: '退出登录',
    key: 'logout',
  },
];

const MainLayout: React.FC<RouteComponentProps> = (props) => {
  const { history } = props;
  const { menuData, selectedKeys, openKeys, setState, breadcrumb } = useMenuData();

  const antdMenuData = useMemo(() => getAntdMenuData(menuData), [menuData]);

  /**
   * @description 用户下拉菜单点击
   */
  function onDropDownMenuClick(key: string) {
    if (key === 'logout') {
      // 退出登录
      history.push(routerTree.login);
    }
  }

  /**
   * @description 面包屑返回
   */
  function onBreadcrumbBack() {
    history.goBack();
  }

  return (
    <>
      <RtcProvider>
        <Layout style={{ height: '100vh' }}>
          <div style={{ height: '100%' }}>
            <Sider style={{ height: '100%' }}>
              <div
                style={{
                  margin: 16,
                  lineHeight: '32px',
                  background: 'rgba(255, 255, 255, .3)',
                  textAlign: 'center',
                  color: '#fff',
                }}
              >
                xymm-app-ts
              </div>
              <Menu
                theme="dark"
                selectedKeys={selectedKeys}
                openKeys={openKeys}
                onOpenChange={(openKeys) => setState({ openKeys })}
                mode="inline"
                onClick={({ key }) => history.push(key)}
                items={antdMenuData}
              />
            </Sider>
          </div>
          <Layout style={{ height: '100%', flex: 1 }}>
            <Header
              style={{
                padding: '0 16px',
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <RollbackOutlined
                  style={{ marginRight: 7, color: 'rgba(0, 0, 0, 0.85)', cursor: 'pointer' }}
                  onClick={onBreadcrumbBack}
                />
                <Breadcrumb>
                  <Breadcrumb.Item>首页</Breadcrumb.Item>
                  {breadcrumb.map((item) => (
                    <Breadcrumb.Item key={item.path}>{item.title}</Breadcrumb.Item>
                  ))}
                </Breadcrumb>
              </div>
              <Dropdown
                menu={{
                  items: dropdownMenuItems,
                  onClick({ key }) {
                    onDropDownMenuClick(key);
                  },
                }}
              >
                <div style={{ cursor: 'pointer', padding: '0 12px' }}>admin</div>
              </Dropdown>
            </Header>
            <Content style={{ margin: 24 }}>{props.children}</Content>
          </Layout>
        </Layout>
      </RtcProvider>
    </>
  );
};

export default MainLayout;
