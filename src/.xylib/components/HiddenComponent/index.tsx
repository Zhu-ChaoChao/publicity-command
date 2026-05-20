import React, { useEffect, useState } from 'react';

import { withRouter } from 'react-router-dom';
import { findHighMenu } from '@xylib/components/RouterRender/utils/menuInfo';
import useMenuData from '@xylib/hooks/useMenuData';

const HiddenComponent = withRouter(({ history }) => {
  const { menuData, routeData, selectedKeys, setState } = useMenuData((model) => [
    model.menuData,
    model.routeData,
    model.setState,
  ]);
  const [init, setInit] = useState(true);

  const currentPathname = history.location.pathname;

  function setMenuInfo() {
    const currentMenuPathInfo =
      findHighMenu({
        data: menuData,
        currentPathname,
        currentSearch: history.location.search,
      }) || [];
    const currentRoutePathInfo =
      findHighMenu({
        data: routeData,
        currentPathname,
        currentSearch: history.location.search,
      }) || [];
    setState({
      openKeys: (() => {
        const list = currentMenuPathInfo.map((item) => item.path);
        list.pop();
        return list;
      })(),
      selectedKeys: currentMenuPathInfo.map((item) => item.path),
      breadcrumb: currentRoutePathInfo,
    });
  }

  useEffect(() => {
    if (!menuData?.length || !setInit) {
      return;
    }

    if (!selectedKeys?.length) {
      setTimeout(() => setInit(false), 20);
    } else {
      setMenuInfo();
    }
  }, [menuData, routeData, currentPathname]);

  useEffect(() => {
    if (!init) {
      setMenuInfo();
      setInit(true);
    }
  }, [init, currentPathname]);

  return <></>;
});

export default HiddenComponent;
