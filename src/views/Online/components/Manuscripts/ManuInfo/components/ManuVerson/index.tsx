import React from 'react';
import styles from './index.module.scss';
import { XyTable } from 'cloud-xinyi';

const columns = [
  {
    title: '版本号',
    dataIndex: 'title',
    render: (text, record, index) => <span>{index + 1}</span>,
  },
  {
    title: '操作人',
    dataIndex: 'operator',
    width: 100,
  },
  {
    title: '修改时间',
    dataIndex: 'operationtime',
  },
];

function ManuVerson(props) {
  const { info } = props;
  const data = {
    total: info?.manuscriptSubmitList?.length,
    size: info?.manuscriptSubmitList?.length,
    pages: 1,
    current: 1,
    records: info?.manuscriptSubmitList || [],
  };

  return (
    <div className={styles.attrBody}>
      <XyTable columns={columns} data={data} canSelect={false} showPage={false} />
    </div>
  );
}

export default ManuVerson;
