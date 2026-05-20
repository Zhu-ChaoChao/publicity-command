import * as CryptoJS from 'crypto-js';
import { hex_md5 } from './md5';

class PasswordUtils {
  //测试某个字符是属于哪一类.
  static CharMode(iN: number) {
    if (iN >= 48 && iN <= 57)
      //数字
      return 1;
    if (iN >= 65 && iN <= 90)
      //大写字母
      return 2;
    if (iN >= 97 && iN <= 122)
      //小写
      return 4;
    return 8; //特殊字符
  }

  /**
   * @description 计算出当前密码当中一共有多少种模式
   */
  static bitTotal(num: number) {
    let modes = 0;
    for (let i = 0; i < 4; i++) {
      if (num & 1) modes++;
      num >>>= 1;
    }
    return modes;
  }

  /**
   * @description 返回密码的强度级别
   */
  static checkStrong(sPW: string) {
    if (sPW.length < 8) return 0; //密码太短
    let Modes = 0;
    for (let i = 0; i < sPW.length; i++) {
      // 测试每一个字符的类别并统计一共有多少种模式.
      // charCodeAt():返回unicode编码的值
      Modes |= this.CharMode(sPW.charCodeAt(i)); // 测试某个字符属于哪一类
    }
    return this.bitTotal(Modes); // 计算出当前密码当中一共有多少种模式
  }

  static encryptByDES(message: string) {
    const keyHex = CryptoJS.enc.Utf8.parse('apipartyxinhuacms1234567');
    const encrypted = CryptoJS.TripleDES.encrypt(hex_md5(message), keyHex, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    });
    return encrypted.toString();
  }
}

export default PasswordUtils;
