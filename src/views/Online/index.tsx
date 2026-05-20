import React from 'react';
import AllMode from './components/AllMode';
import RtcProvider from '@/components/RtcProvider';

const OnlinePage = () => {
  return (
    <>
      <RtcProvider>
        <AllMode />
      </RtcProvider>
    </>
  );
};

export default OnlinePage;
