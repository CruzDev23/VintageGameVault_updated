const orderRouter = require('express').Router();
const { createOrder, getOrders, getOrderById, updateOrderStatus } = require('../controllers/order/order');
const authUser = require('../../middlewares/authUser/authUser');

orderRouter.post('/', authUser, createOrder);
orderRouter.get('/', authUser, getOrders);
orderRouter.get('/:id', authUser, getOrderById);
orderRouter.put('/:id', authUser, updateOrderStatus);

module.exports = orderRouter;