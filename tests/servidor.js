import { setupServer } from 'msw/node';
import { handlers } from '../src/mocks/handlers.js';

export const servidor = setupServer(...handlers);
