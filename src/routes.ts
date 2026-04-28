import { Request, Response } from 'express';
import * as http from 'http';
import { v4 as uuidv4, v1 as uuidv1 } from 'uuid';
import {
  APP_ID,
  APP_KEY,
  VERSION,
  REAL_SERVER_IP,
} from './config';
import { decryptRequest, encryptResponse } from './crypto';
import { verifySign, RequestData } from './sign';
import { logRequest, logResponse, logError, logWarn } from './logger';

function parseRequestBody(req: Request): RequestData | null {
  try {
    let rawBody = req.body;

    if (typeof rawBody === 'string') {
      rawBody = rawBody.replace(/=+$/, '').trim();
      return JSON.parse(rawBody);
    }

    if (typeof rawBody === 'object' && rawBody !== null) {
      const keys = Object.keys(rawBody);
      if (keys.length === 1) {
        const firstKey = keys[0];
        if (firstKey.startsWith('{') || firstKey.startsWith('"')) {
          return JSON.parse(firstKey);
        }
      }
      return rawBody as RequestData;
    }

    return null;
  } catch (e) {
    logError(`Parse body failed: ${e}`);
    return null;
  }
}

function jsonResponse(res: Response, data: { status?: number; msg?: string; data?: string }): void {
  const ordered = {
    status: data.status ?? 200,
    msg: data.msg ?? 'OK',
    data: data.data ?? '',
  };
  const jsonStr = JSON.stringify(ordered);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(jsonStr);
}

function makeResponseData(nonce: string, timestamp: number | string, extraData: Record<string, unknown>): string {
  const response = {
    nonce,
    timestamp,
    ...extraData,
  };
  const jsonStr = JSON.stringify(response);
  const encrypted = encryptResponse(jsonStr);
  logResponse(JSON.parse(jsonStr));
  return encrypted;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

function decryptAndReplace(body: Record<string, unknown>): Record<string, unknown> {
  const encrypted = body.data as string;
  if (encrypted) {
    const decrypted = JSON.parse(decryptRequest(encrypted));
    return { ...body, data: decrypted };
  }
  return body;
}

// ============== API 路由处理函数 ==============

export function handleAppInit(req: Request, res: Response): void {
  try {
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const bodyJson = JSON.parse(rawBody);
    logRequest('/v1/appInit', decryptAndReplace(bodyJson));

    const options: http.RequestOptions = {
      hostname: REAL_SERVER_IP,
      port: 80,
      path: '/v1/appInit',
      method: 'POST',
      headers: {
        'Host': 'bgp.tyserve.net',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(rawBody),
      },
      timeout: 10000,
    };

    const proxyReq = http.request(options, (proxyRes) => {
      let body = '';
      proxyRes.on('data', (chunk: Buffer) => {
        body += chunk.toString();
      });
      proxyRes.on('end', () => {
        res.status(proxyRes.statusCode || 200);
        res.setHeader('Content-Type', proxyRes.headers['content-type'] || 'text/html; charset=utf-8');
        res.send(body);
      });
    });

    proxyReq.on('error', (err) => {
      logError(`appInit proxy failed: ${err.message}`);
      jsonResponse(res, { status: 500, msg: err.message });
    });

    proxyReq.write(rawBody);
    proxyReq.end();
  } catch (e) {
    logError(`appInit: ${e}`);
    jsonResponse(res, { status: 500, msg: String(e) });
  }
}

export function handleCdkeyLogin(req: Request, res: Response): void {
  try {
    const dataJson = parseRequestBody(req);
    if (!dataJson) {
      logError(`cdkeyLogin: cannot parse body`);
      jsonResponse(res, { status: 400, msg: '无法解析请求数据' });
      return;
    }

    if (!verifySign(dataJson)) {
      logWarn('cdkeyLogin: sign verification failed');
      jsonResponse(res, { status: 403, msg: '签名验证失败' });
      return;
    }

    const body = dataJson as unknown as Record<string, unknown>;
    logRequest('/v1/cdkeyLogin', decryptAndReplace(body));

    const nonce = dataJson.nonce || '';
    const timestamp = dataJson.timestamp || 0;

    const fakeToken = uuidv4().toUpperCase();

    const expireDate = new Date();
    expireDate.setFullYear(expireDate.getFullYear() + 1);
    const extraData = {
      token: fakeToken,
      boss: 'ms',
      group: '普通',
      finaltime: formatDate(expireDate),
      tally: 0.0,
    };

    const responseData = makeResponseData(nonce, timestamp, extraData);

    jsonResponse(res, {
      status: 200,
      msg: 'OK',
      data: responseData,
    });
  } catch (e) {
    logError(`cdkeyLogin: ${e}`);
    jsonResponse(res, { status: 500, msg: String(e) });
  }
}

export function handleUserBind(req: Request, res: Response): void {
  try {
    const dataJson = parseRequestBody(req);
    if (!dataJson) {
      logError(`userBind: cannot parse body`);
      jsonResponse(res, { status: 400, msg: '无法解析请求数据' });
      return;
    }

    if (!verifySign(dataJson)) {
      logWarn('userBind: sign verification failed');
      jsonResponse(res, { status: 403, msg: '签名验证失败' });
      return;
    }

    const body = dataJson as unknown as Record<string, unknown>;
    logRequest('/v1/userBind', decryptAndReplace(body));

    const nonce = '{' + uuidv1().toUpperCase() + '}';
    const timestamp = Math.floor(Date.now() / 1000);

    const extraData = { msg: '绑定成功' };
    const responseData = makeResponseData(nonce, timestamp, extraData);

    jsonResponse(res, {
      status: 200,
      msg: 'OK',
      data: responseData,
    });
  } catch (e) {
    logError(`userBind: ${e}`);
    jsonResponse(res, { status: 500, msg: String(e) });
  }
}
