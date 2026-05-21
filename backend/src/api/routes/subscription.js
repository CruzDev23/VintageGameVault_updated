const subscriptionRouter = require('express').Router();
const {
	subscribe,
	getSubscriptions,
	getSubscriptionById,
	updateSubscription,
	unsubscribe
} = require('../controllers/subscription/subscription');

subscriptionRouter.post('/', subscribe);
subscriptionRouter.get('/', getSubscriptions);
subscriptionRouter.get('/:id', getSubscriptionById);
subscriptionRouter.put('/:id', updateSubscription);
subscriptionRouter.delete('/:id', unsubscribe);

module.exports = subscriptionRouter;