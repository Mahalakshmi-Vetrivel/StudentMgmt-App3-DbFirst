// Runs before every test file (see setupFilesAfterEnv in jest.config.cjs).
import { TextDecoder, TextEncoder } from 'node:util';

// Adds DOM matchers such as expect(element).toBeInTheDocument() to Jest.
import '@testing-library/jest-dom';

// jsdom (Jest's fake browser) does not provide TextEncoder/TextDecoder,
// but React Router needs them. Node has them built in, so we lend them to jsdom.
Object.assign(globalThis, { TextEncoder, TextDecoder });
