// Jest configuration (".cjs" because package.json says "type": "module").
module.exports = {
  testEnvironment: 'jsdom',                          // a fake browser (document, window, localStorage)
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],   // runs before every test file
  moduleNameMapper: {
    '\\.(css)$': 'identity-obj-proxy'                // tests do not need real CSS
  },
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}']
};
