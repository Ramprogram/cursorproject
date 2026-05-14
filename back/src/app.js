import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }

        const isLocalhostOrigin =
          origin === env.clientOrigin || /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);

        callback(null, isLocalhostOrigin);
      }
    })
  );
  app.use(express.json());
  app.use('/api', routes);
  app.use(errorHandler);

  return app;
};
