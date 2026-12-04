// Babel is used ONLY by Jest (Vite has its own compiler).
// Jest runs in Node, which does not understand JSX or "import" in our files,
// so Babel converts them to plain JavaScript before each test runs.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }], // modern JS -> what this Node version runs
    ['@babel/preset-react', { runtime: 'automatic' }]        // JSX -> JavaScript (no "import React" needed)
  ]
};
