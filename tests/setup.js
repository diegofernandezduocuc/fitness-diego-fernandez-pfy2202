import '@testing-library/jest-dom';
import '@testing-library/react';
import { servidor } from './servidor.js';

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  servidor.resetHandlers();
  jest.restoreAllMocks();
  localStorage.clear();
});
afterAll(() => servidor.close());
