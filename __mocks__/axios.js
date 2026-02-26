// __mocks__/axios.js
const axios = {
  post: jest.fn(() => Promise.resolve({ data: {} })),
  get: jest.fn(() => Promise.resolve({ data: {} })),
  // Add other methods as needed
};
module.exports = axios;
