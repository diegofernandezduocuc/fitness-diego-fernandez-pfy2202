module.exports = {
  testEnvironment: '<rootDir>/tests/entorno.cjs',
  testEnvironmentOptions: { url: 'http://localhost/', customExportConditions: ['node', 'node-addons'] },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['<rootDir>/tests/**/*.test.js', '<rootDir>/tests/**/*.test.jsx'],
  transform: { '^.+\\.[cm]?jsx?$': 'babel-jest' },
  transformIgnorePatterns: ['/node_modules/(?!(msw|@mswjs|@open-draft|@bundled-es-modules|until-async|outvariant|is-node-process|strict-event-emitter|headers-polyfill|rettime|@inquirer|type-fest|graphql|cookie|tough-cookie|tldts|tldts-core|@exodus)/)'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageReporters: ['text', 'html', 'lcov'],
  coverageThreshold: { global: { statements: 90, functions: 90, lines: 90 } },
  clearMocks: true,
};
