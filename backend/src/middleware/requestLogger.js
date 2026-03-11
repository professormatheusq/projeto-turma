import morgan from 'morgan';
import { appLog } from '../services/logger.js';

const stream = {
  write: (message) => appLog('http_request', { request: message.trim() })
};

export default morgan('[:date[iso]] :method :url :status :response-time ms', { stream });
