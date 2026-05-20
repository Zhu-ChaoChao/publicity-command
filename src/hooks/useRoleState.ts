import { useState, useEffect } from 'react';

function useRoleState(type) {
  const [list, setList] = useState([]);

  useEffect(() => {}, [type]);

  return { list };
}

export default useRoleState;
