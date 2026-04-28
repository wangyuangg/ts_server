# MSS Fake Server - TypeScript 实现

基于逆向工程分析的 MSS 登录器认证协议伪造服务器。

## 项目结构

```
ts_server/
├── src/
│   ├── config.ts      # 配置常量 (appid, appkey, 加密密钥等)
│   ├── crypto.ts      # 加密/解密算法实现
│   ├── sign.ts        # MD5 签名验证
│   ├── routes.ts      # API 路由处理
│   ├── test.ts        # 加密解密测试
│   └── index.ts       # 主入口
├── build.mjs          # esbuild 构建脚本
├── package.json
├── tsconfig.json
└── README.md
```

## 使用方法

### 1. 安装依赖

```bash
cd ts_server
npm install
```

### 2. 编译为单个 index.mjs

```bash
npm run build
```

编译产物为 `dist/index.mjs`（单个文件，已打包所有依赖）。

### 3. 运行测试 (验证加密解密是否正确)

```bash
node dist/index.mjs --test
# 或
npm test
```

### 4. 启动服务器

```bash
node dist/index.mjs
# 或
npm start
```

### 5. 配置 hosts 文件

以管理员身份打开 `C:\Windows\System32\drivers\etc\hosts`，添加：

```
127.0.0.1 bgp.tyserve.net
```

### 6. 运行目标程序

启动服务器后，运行 `MSS2.0.exe`，请求将被劫持到本服务器。

## API 端点

| 端点 | 功能 | 说明 |
|------|------|------|
| `POST /v1/appInit` | 软件初始化 | 转发到原服务器 `183.60.227.35` |
| `POST /v1/cdkeyLogin` | 卡密登录 | 返回假 token，有效期 1 年 |
| `POST /v1/setAppMessage` | 设置应用消息 | 返回成功 |
| `POST /v1/userBind` | 绑定用户 | 返回成功 |

## 协议细节

### 签名算法

```
MD5(appid + nonce + signKey + timestamp + data)
```

### 请求加密 (客户端→服务器)

```
加密: (byte - 104) XOR mKey11[i]
解密: ((byte XOR mKey11[i]) + 104)
mKey11 = [21, 7, 127, 20, 63, 128, 88, 133, 33, 246, 244]
```

### 响应加密 (服务器→客户端)

```
加密: (byte - 8) XOR mKey13[i]
解密: ((byte XOR mKey13[i]) + 8)
mKey13 = [1, 112, 219, 26, 87, 199, 249, 59, 228, 69, 66, 220, 45]
```

## 配置

| 参数 | 值 |
|------|-----|
| appid | 2876 |
| appkey | BDD09ED5-82E5-424C-A6A7-C8AC7F66A013 |
| signKey | jcpNWyTTzwg |
| version | 123144 |
| 原服务器 IP | 183.60.227.35 |

## 与 Python 版本对比

TypeScript 版本完全复刻了 Python 版本 `fake_server_hijack.py` 的所有功能：

- ✅ 相同的加密/解密算法
- ✅ 相同的签名验证逻辑
- ✅ 相同的 API 端点处理
- ✅ appInit 转发到原服务器
- ✅ cdkeyLogin 返回假 token
- ✅ setAppMessage / userBind 返回成功
- ✅ 编译为单个 `index.mjs` 文件，无需额外依赖
