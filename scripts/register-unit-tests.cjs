const path = require('node:path');
const { register } = require('ts-node');

register({
  project: path.resolve(__dirname, '../tsconfig.json'),
  compilerOptions: { module: 'CommonJS' },
  transpileOnly: true,
});
