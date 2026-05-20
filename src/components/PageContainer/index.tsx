import React from 'react';
import './index.scss';

import classNames from 'classnames';

const prefix = 'global-page-container';

type IPageRowProps = {
  /** 高度 */
  height?: number | 'auto';
  /** 展示样式 */
  style?: React.CSSProperties;
  /** 样式名 */
  className?: string;
};

const PageRow: React.FC<IPageRowProps> = ({ children, height, style, className }) => {
  const rowStyle: React.CSSProperties = {
    height,
    flex: typeof height === 'number' ? `0 0 ${height}px` : 'unset',
    ...style,
  };

  return (
    <div className={classNames(`${prefix}-row`, className)} style={rowStyle}>
      {children}
    </div>
  );
};

PageRow.defaultProps = {
  height: 62,
};

type IPageScrollProps = {
  style?: React.CSSProperties;
};

const PageScroll: React.FC<IPageScrollProps> = ({ children, style }) => {
  return (
    <div className={`${prefix}-scroll`} style={style}>
      {children}
    </div>
  );
};

type IPageContainerProps = {
  children?: React.ReactNode;
  /** 顶部区域 */
  header?: React.ReactNode;
  /** 顶部区域高度 */
  headerHeight?: number;
  /** 顶部区域样式 */
  headerStyle?: React.CSSProperties;
  /** 内容区域样式 */
  contentStyle?: React.CSSProperties;
  /** 底部固定区域 */
  footer?: React.ReactNode;
  /** 宽度 */
  width?: number;
  /** 根样式 */
  style?: React.CSSProperties;
};

/**
 * @description 页容器
 */
function PageContainer(props: IPageContainerProps) {
  const { header, headerHeight, headerStyle, contentStyle, footer, children, width, style } = props;

  const wrapStyle: React.CSSProperties = {
    width: width ? width : '100%',
    flex: width ? `0 0 ${width}px` : 1,
    ...style,
  };

  return (
    <div className={`${prefix}-wrap`} style={wrapStyle}>
      {header ? (
        <PageRow
          className={headerHeight ? '' : 'auto-height'}
          height={headerHeight ?? 'auto'}
          style={headerStyle}
        >
          {header}
        </PageRow>
      ) : null}
      <PageScroll style={contentStyle}>{children}</PageScroll>
      {footer ? <PageRow className="type-footer">{footer}</PageRow> : null}
    </div>
  );
}

/**
 * @description 多列页容器（内部包含多个页容器即可）
 */
const PageGroup: React.FC<IPageContainerProps> = ({ children }) => {
  return (
    <div className={`${prefix}-group`}>
      <div className={`${prefix}-group-container`}>{children}</div>
    </div>
  );
};

PageContainer.Group = PageGroup;

export default PageContainer;
