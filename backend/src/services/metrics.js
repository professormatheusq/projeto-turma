import client from 'prom-client';

client.collectDefaultMetrics();

export const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status']
});

export async function getMetrics() {
  return client.register.metrics();
}
