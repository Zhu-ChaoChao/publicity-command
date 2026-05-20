const transUrl = (url) => {
  if (url.startsWith('https://')) {
    return url;
  } else {
    return window.location.host.includes('app.testnewmedia') ||
      window.location.host.includes('localhost')
      ? `https://appmedia.dg.cn/rhptdraftlib${url}`
      : `https://${window.location.host}/rhptdraftlib${url}`;
  }
};
export default transUrl;
