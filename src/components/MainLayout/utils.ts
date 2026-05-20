import { IXyMenuDataItem } from '@xylib/hooks/useMenuData';
import { MenuProps } from 'antd';

const formatUrl = (url: string) => {
  if (!url) {
    return '';
  }
  return url[0] === '/' ? url : `/${url}`;
};

/**
 * @description 递归生成 antd Menu 支持的菜单数据
 */
export const getAntdMenuData = (data: IXyMenuDataItem[]): MenuProps['items'] =>
  (data || []).map((item) => {
    const children = getAntdMenuData(item.children);
    return {
      label: item.title,
      key: formatUrl(item.path),
      icon: item.icon,
      children: children?.length ? children : undefined,
    };
  });
