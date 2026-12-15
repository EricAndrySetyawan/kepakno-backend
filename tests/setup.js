// Test setup file
require('dotenv').config();

// Mock database
jest.mock('../src/config/db', () => ({
  testConnection: jest.fn().mockResolvedValue(true),
  initializeDatabase: jest.fn().mockResolvedValue(true),
  query: jest.fn(),
  getConnection: jest.fn(),
}));

// Global test timeout
jest.setTimeout(10000);

// Log test output
beforeEach(() => {
  console.log('\n--- Test Start ---');
});

afterEach(() => {
  console.log('--- Test End ---\n');
});

// Mock logger to avoid noise in test output
jest.mock('../src/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    http: jest.fn(),
  },
  morganLogger: {
    stream: {
      write: jest.fn(),
    },
  },
}));
