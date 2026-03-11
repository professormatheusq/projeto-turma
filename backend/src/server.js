import app from './app.js';
import env from './config/env.js';
import { appLog } from './services/logger.js';

app.listen(env.port, () => {
  appLog('backend_started', {
    port: env.port,
    env: env.nodeEnv
  });
});
