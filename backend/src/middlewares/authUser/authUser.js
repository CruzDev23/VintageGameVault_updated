const createAuthMiddleware = require('../authShared/createAuthMiddleware');

const authUser = createAuthMiddleware('Token verification failed:');

module.exports = authUser;