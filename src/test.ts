/**
 * 加密解密测试模块
 * 验证 TypeScript 实现与 Python 版本结果一致
 */

import { decryptRequest, encryptResponse, decryptResponse } from './crypto';
import {
  CLIENT_ENCRYPT_MKEY,
  CLIENT_ENCRYPT_CONST,
  SERVER_ENCRYPT_MKEY,
  SERVER_ENCRYPT_CONST,
} from './config';

/**
 * 运行加密解密测试
 */
export function testEncryption(): void {
  console.log('\n' + '='.repeat(60));
  console.log('加密解密测试');
  console.log('='.repeat(60));

  // 测试响应加密/解密
  const testResponse = '{"nonce":"test","timestamp":123,"msg":"hello"}';
  console.log(`响应原始数据: ${testResponse}`);

  const encrypted = encryptResponse(testResponse);
  console.log(`响应加密后: ${encrypted.substring(0, 50)}...`);

  // 模拟客户端解密
  const decrypted = decryptResponse(encrypted);
  console.log(`客户端解密后: ${decrypted}`);
  console.log(`响应匹配: ${testResponse === decrypted}`);

  // 测试请求解密 (使用抓包数据)
  console.log();
  const testRequestEncrypted = "06BD861C3783A5949B244ECFDBA3DCEE5D8448E4263EC8CABAD8F54C8340F8382DDAC2A4C4E65B975BEF382DDDCEB4AEFB3A56782BFDF51201C5C68549924EE83A38AF12";
  const decryptedRequest = decryptRequest(testRequestEncrypted);
  console.log(`请求解密测试: ${decryptedRequest}`);

  // 验证结果
  const expectedDecrypted = '{"appkey":"BDD09ED5-82E5-424C-A6A7-C8AC7F66A013","version":"123144"}';
  const requestMatch = decryptedRequest === expectedDecrypted;
  console.log(`请求解密匹配: ${requestMatch}`);

  if (!requestMatch) {
    console.log(`  期望: ${expectedDecrypted}`);
    console.log(`  实际: ${decryptedRequest}`);
  }

  // 打印配置信息
  console.log('\n' + '-'.repeat(40));
  console.log('加密参数:');
  console.log(`  mKey11 (${CLIENT_ENCRYPT_MKEY.length} 字节): [${CLIENT_ENCRYPT_MKEY.join(', ')}]`);
  console.log(`  请求加密常量: ${CLIENT_ENCRYPT_CONST}`);
  console.log(`  mKey13 (${SERVER_ENCRYPT_MKEY.length} 字节): [${SERVER_ENCRYPT_MKEY.join(', ')}]`);
  console.log(`  响应加密常量: ${SERVER_ENCRYPT_CONST}`);
  console.log('-'.repeat(40));
}

testEncryption();
console.log('\n[+] 测试完成');
