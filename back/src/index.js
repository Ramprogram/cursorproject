import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`سرور روی درگاه ${env.port} اجرا شد`);
});
