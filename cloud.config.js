const webpack = require('webpack');
const { defineConfig } = require('xymm-cli');

module.exports = defineConfig(function ({ project, mode }) {
  return {
    port: 999,

    title: 'typescript app',

    cloudXyScssModifyVars: {
      'xy-primary-color': '#1767f5',
    },

    alias: {
      crypto: require.resolve('crypto-browserify'),
      stream: require.resolve('stream-browserify'),
      buffer: require.resolve('buffer'),
      vm: require.resolve('vm-browserify'),
      process: require.resolve('process/browser'),
    },

    babelPluginImport: {
      antd: false,
    },

    define: {
      process: {
        env: {
          mode: JSON.stringify(mode),
          NODE_ENV: JSON.stringify(mode),
          project: JSON.stringify(project),
        },
        browser: JSON.stringify(true),
        version: JSON.stringify(''),
        versions: {
          node: JSON.stringify(''),
        },
      },
    },

    proxy: {
      // '/gw/cms': {
      //   target: 'https://testxwm.media.xinhuamm.net/', //测试地址
      //   changeOrigin: true,
      // },
      // '/gw/rtc': {
      //   target: 'https://testxwm.media.xinhuamm.net/', //测试地址
      //   changeOrigin: true,
      // },
      // '/ws': {
      //   target: 'https://testxwm.media.xinhuamm.net/', //测试地址
      //   changeOrigin: true,
      // },
      // '/gslb': {
      //   target: 'https://rgslb-gtm.rtc.aliyuncs.com/', //测试地址
      //   changeOrigin: true,
      // },
      // '/amap': {
      //   target: 'https://restapi.amap.com',
      //   changeOrigin: true,
      //   pathRewrite: {
      //     '^/amap': '/',
      //   },
      // },
      '/rhptplanning': {
        target: 'https://appmedia.dg.cn',
        // target: 'https://app.testnewmedia.xinhuaapp.com',
        changeOrigin: true,
      },
      '/planning': {
        target: 'https://app.test.cnxapp.gov.cn',
        // target: 'https://app.testnewmedia.xinhuaapp.com',
        changeOrigin: true,
      },
      '/api': {
        target: 'https://app.testnewmedia.xinhuaapp.com',
        changeOrigin: true,
        pathRewrite: {
          '^/amap': '',
        },
      },
    },
    webpackConfig: {
      resolve: {
        fallback: {
          crypto: require.resolve('crypto-browserify'),
          stream: require.resolve('stream-browserify'),
          buffer: require.resolve('buffer'),
          vm: require.resolve('vm-browserify'),
          process: require.resolve('process/browser'),
        },
      },
      plugins: [
        new webpack.ProvidePlugin({
          Buffer: ['buffer', 'Buffer'],
          process: 'process/browser',
        }),
      ],
    },
    publicPath: `/statics/${project}/`,
    outputDirName: project,
    mock: true,
  };
});
