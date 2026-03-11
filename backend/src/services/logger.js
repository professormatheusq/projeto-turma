export function appLog(message, extra = {}) {
  const payload = {
    timestamp: new Date().toISOString(),
    level: 'info',
    message,
    ...extra
  };
  console.log(JSON.stringify(payload));
}

export function appError(message, extra = {}) {
  const payload = {
    timestamp: new Date().toISOString(),
    level: 'error',
    message,
    ...extra
  };
  console.error(JSON.stringify(payload));
}
