const subscriptionRouter = require('express').Router();
const { subscribe } = require('../controllers/subscription/subscription');

subscriptionRouter.post('/', subscribe);

module.exports = subscriptionRouter;