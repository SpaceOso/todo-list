const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({ register });

const todoOperations = new client.Counter({
  name: 'todo_operations_total',
  help: 'Total number of todo CRUD operations',
  labelNames: ['operation', 'status'],
  registers: [register],
});

const dbHealthGauge = new client.Gauge({
  name: 'db_health_status',
  help: 'Database health status (1=healthy, 0=unhealthy)',
  registers: [register],
});

function recordTodoOperation(operation, status) {
  todoOperations.inc({ operation, status });
}

function setDbHealth(healthy) {
  dbHealthGauge.set(healthy ? 1 : 0);
}

module.exports = {
  register,
  recordTodoOperation,
  setDbHealth,
};
