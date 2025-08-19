// Jest shim for nanoid ESM in CommonJS Jest runtime
// Provides minimal API used in the codebase
const crypto = require('crypto');

function nanoid(size = 21) {
  // Simple random string based on base64url; good enough for tests
  return crypto.randomBytes(Math.ceil((size * 3) / 4)).toString('base64url').slice(0, size);
}

function customAlphabet(alphabet, size = 21) {
  const chars = alphabet.split('');
  return function generate() {
    let id = '';
    for (let i = 0; i < size; i++) {
      id += chars[Math.floor(Math.random() * chars.length)];
    }
    return id;
  };
}

module.exports = { nanoid, customAlphabet };
