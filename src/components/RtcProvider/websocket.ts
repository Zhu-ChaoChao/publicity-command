export default ({ address, onclose }, callback) => {
  const roomSocket = new WebSocket(address);
  roomSocket.onopen = function () {
    roomSocket.send(JSON.stringify({ event: 'CONNECTION_PASS', data: {} }));
    roomSocket.send(
      JSON.stringify({
        event: 'SESSION_KEEPING',
      }),
    );
    callback(roomSocket);
    setInterval(() => {
      roomSocket.send(
        JSON.stringify({
          event: 'SESSION_KEEPING',
        }),
      );
    }, 5000);
  };

  roomSocket.onclose = (event) => {
    console.log('WebSocket is closed now.');
    setTimeout(() => {
      onclose();
    }, 4000);
  };
  // roomSocket.onerror = function () {
  //   // 尝试连接
  // };

  return roomSocket;
};
