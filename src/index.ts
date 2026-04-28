import express from 'express';
import { APP_ID, APP_KEY, SIGN_KEY, SERVER_PORT } from './config';
import {
  handleAppInit,
  handleCdkeyLogin,
  handleUserBind,
} from './routes';
import { logInfo } from './logger';

const app = express();

app.use(express.text({ type: '*/*' }));

app.post('/v1/appInit', handleAppInit);
app.post('/v1/cdkeyLogin', handleCdkeyLogin);
app.post('/v1/userBind', handleUserBind);

app.use((_req, res) => {
  res.status(404).json({ status: 404, msg: 'Not Found', data: '' });
});

console.log('============================================================');
console.log('MSS Fake Server - URL Hijack Version (TypeScript)');
console.log('============================================================');
console.log(`appid : ${APP_ID}`);
console.log(`appkey: ${APP_KEY}`);
console.log(`sign  : ${SIGN_KEY}`);
console.log('============================================================');

app.listen(SERVER_PORT, '0.0.0.0', () => {
  logInfo(`Server started on http://0.0.0.0:${SERVER_PORT}`);
});
