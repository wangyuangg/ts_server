/**
 * 加密/解密模块
 * 实现与 MSS2.0.exe 二进制匹配的加密算法
 * 
 * 请求加密 (客户端→服务器):
 *   加密: (byte - 104) XOR mKey11[i]
 *   解密: ((byte XOR mKey11[i]) + 104)
 * 
 * 响应加密 (服务器→客户端):
 *   加密: (byte - 8) XOR mKey13[i]
 *   解密: ((byte XOR mKey13[i]) + 8)
 */

import {
    CLIENT_ENCRYPT_MKEY,
    CLIENT_ENCRYPT_CONST,
    SERVER_ENCRYPT_MKEY,
    SERVER_ENCRYPT_CONST,
} from './config';

/**
 * 数字转大写十六进制字符串 (2字符)
 */
function byteToHex(n: number): string {
    const s = (n & 0xFF).toString(16).toUpperCase();
    return s.length === 2 ? s : '0' + s;
}

/**
 * 十六进制字符串转数字
 */
function hexToByte(s: string): number {
    return parseInt(s, 16);
}

/**
 * 解密客户端请求数据
 * 服务器端解密: ((byte XOR mKey11[i]) + 104)
 * 
 * @param encryptedHex - 十六进制加密字符串
 * @returns 解密后的 JSON 字符串
 */
export function decryptRequest(encryptedHex: string): string {
    const bytes: number[] = [];
    for (let i = 0; i < encryptedHex.length; i += 2) {
        bytes.push(hexToByte(encryptedHex.substring(i, i + 2)));
    }

    const result = Buffer.alloc(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
        const decrypted = ((bytes[i] ^ CLIENT_ENCRYPT_MKEY[i % CLIENT_ENCRYPT_MKEY.length]) + CLIENT_ENCRYPT_CONST) & 0xFF;
        result[i] = decrypted;
    }

    return result.toString('utf-8');
}

/**
 * 加密服务器响应数据
 * 服务器端加密: (byte - 8) XOR mKey13[i]
 * 
 * @param plainText - 明文字符串
 * @returns 十六进制加密字符串
 */
export function encryptResponse(plainText: string): string {
    const bytes = Buffer.from(plainText, 'utf-8');
    let result = '';

    for (let i = 0; i < bytes.length; i++) {
        const encrypted = ((bytes[i] - SERVER_ENCRYPT_CONST) ^ SERVER_ENCRYPT_MKEY[i % SERVER_ENCRYPT_MKEY.length]) & 0xFF;
        result += byteToHex(encrypted);
    }

    return result;
}

/**
 * 模拟客户端解密响应数据 (用于测试验证)
 * 客户端解密: ((byte XOR mKey13[i]) + 8)
 * 
 * @param encryptedHex - 十六进制加密字符串
 * @returns 解密后的 JSON 字符串
 */
export function decryptResponse(encryptedHex: string): string {
    const bytes: number[] = [];
    for (let i = 0; i < encryptedHex.length; i += 2) {
        bytes.push(hexToByte(encryptedHex.substring(i, i + 2)));
    }

    const result = Buffer.alloc(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
        const decrypted = ((bytes[i] ^ SERVER_ENCRYPT_MKEY[i % SERVER_ENCRYPT_MKEY.length]) + SERVER_ENCRYPT_CONST) & 0xFF;
        result[i] = decrypted;
    }

    return result.toString('utf-8');
}
