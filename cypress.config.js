import { defineConfig } from 'cypress';

export default defineConfig({
  video: false,
  retries: 0,
  e2e: { baseUrl: 'http://127.0.0.1:5173', testIsolation: true, specPattern: 'cypress/e2e/**/*.cy.js', supportFile: false },
});
