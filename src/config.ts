/**
 * 配置模块
 * 从二进制逆向分析得到的协议常量
 */

// ============== 应用配置 ==============
export const APP_ID = "2876";
export const APP_KEY = "BDD09ED5-82E5-424C-A6A7-C8AC7F66A013";
export const SIGN_KEY = "jcpNWyTTzwg";
export const VERSION = "123144";
export const REAL_SERVER_IP = "183.60.227.35";
export const SERVER_PORT = parseInt(process.env.PORT || '80', 10);

// ============== 加密算法参数 (来自二进制分析) ==============

// 客户端加密请求用的 mKey (11字节)
// 客户端加密: (byte - 104) XOR mKey11[i]
// 服务器解密: ((byte XOR mKey11[i]) + 104)
export const CLIENT_ENCRYPT_MKEY: number[] = [21, 7, 127, 20, 63, 128, 88, 133, 33, 246, 244];
export const CLIENT_ENCRYPT_CONST = 104;

// 服务器加密响应用的 mKey (13字节)
// 服务器加密: (byte - 8) XOR mKey13[i]
// 客户端解密: ((byte XOR mKey13[i]) + 8)
export const SERVER_ENCRYPT_MKEY: number[] = [1, 112, 219, 26, 87, 199, 249, 59, 228, 69, 66, 220, 45];
export const SERVER_ENCRYPT_CONST = 8;
