import * as crypto from 'crypto';
import { SIGN_KEY } from './config';

export interface RequestData {
  appid?: string;
  nonce?: string;
  timestamp?: number;
  sign?: string;
  data?: string;
}

export function buildSignStr(dataJson: RequestData): string {
  return String(dataJson.appid || '') + (dataJson.nonce || '') + SIGN_KEY + String(dataJson.timestamp || 0) + (dataJson.data || '');
}

export function verifySign(dataJson: RequestData): boolean {
  try {
    const signStr = buildSignStr(dataJson);
    const expectedSign = crypto.createHash('md5').update(signStr).digest('hex');
    return (dataJson.sign || '').toLowerCase() === expectedSign.toLowerCase();
  } catch {
    return false;
  }
}
