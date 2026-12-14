const { TestEnvironment } = require('jest-environment-jsdom');
const { setImmediate, clearImmediate } = require('node:timers');

// JSDOM aporta el DOM; Node aporta las interfaces de red utilizadas por MSW.
const interfaces = Object.fromEntries([
  'fetch', 'Headers', 'Request', 'Response', 'FormData', 'Blob', 'File',
  'TextEncoder', 'TextDecoder', 'ReadableStream', 'WritableStream', 'TransformStream',
  'AbortController', 'AbortSignal', 'BroadcastChannel',
  'structuredClone',
].map(nombre => [nombre, globalThis[nombre]]).filter(([, valor]) => valor !== undefined));

module.exports = class Entorno extends TestEnvironment {
  constructor(config, contexto) {
    super(config, contexto);
    Object.assign(this.global, interfaces, { setImmediate, clearImmediate });
  }
};
