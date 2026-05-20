import React from 'react';
import styles from './index.module.scss';
import { XyTable } from 'cloud-xinyi';

const columns = [
  {
    title: '操作人',
    dataIndex: 'operator',
    width: 100,
  },
  {
    title: '操作',
    dataIndex: 'operation',
  },
  {
    title: '操作时间',
    dataIndex: 'operationtime',
  },
];

function ManuTurn(props) {
  const { info } = props;
  const data = {
    total: info?.operationsList?.length,
    size: info?.operationsList?.length,
    pages: 1,
    current: 1,
    records: info?.operationsList || [],
  };

  return (
    <div className={styles.attrBody}>
      <XyTable columns={columns} data={data} canSelect={false} showPage={false} />
    </div>
  );
}

export default ManuTurn;
