const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const compose = read('docker-compose.yml');
const nginx = read('nginx.conf');
const backend = read('SU-voting-backend-master/server.js');
const databaseConfig = read('SU-voting-backend-master/config/db.js');
const frontendConfig = read('SU-voting-frontend-master/config.js');

assert.match(compose, /db:\s[\s\S]*?healthcheck:/);
assert.match(compose, /DATABASE_URL: postgresql:\/\//);
assert.match(compose, /SESSION_SECRET:\s\$\{SESSION_SECRET:\?/);
assert.match(compose, /web:\s[\s\S]*?8080/);
assert.match(nginx, /location \/api\//);
assert.match(nginx, /proxy_pass http:\/\/backend:5000\/api\//);
assert.match(backend, /SESSION_SECRET must be set in production/);
assert.match(databaseConfig, /DATABASE_SSL === 'true'/);
assert.match(frontendConfig, /API_ORIGIN: window\.location\.hostname/);
assert.doesNotMatch(read('start-project.bat'), /password|matric/i);

console.log('Deployment smoke checks passed.');
