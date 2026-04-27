const Order = require('../../models/order');

const createOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { products, totalPrice, shippingAddress } = req.body;
        const newOrder = await Order.create({ userId, products, totalPrice, shippingAddress });
         return res.status(201).json(newOrder);
    } catch (error) {
        return res.status(500).json({ message: 'Error creating order', error });
    }
};

const getOrders = async (req, res) => {
    try {
        const userId = req.userId;
        const orders = await Order.find({ userId }).populate('products.productId');
        return res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving orders', error });
    }
};

const getOrderById = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const order = await Order.findOne({ _id: id, userId }).populate('products.productId');

        if(!order){
            return res.status(404).json({ message: 'Order not found' });
        }
       return res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving order', error });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const { status } = req.body;

        const updatedOrder = await Order.findOneAndUpdate(
            { _id: id, userId },
            { status },
            { new: true, runValidators: true }
        ).populate('products.productId');

        if(!updatedOrder){
            return res.status(404).json({ message: 'Order not found' });
        };
        return res.json(updatedOrder);
    } catch (error) {
        return res.status(500).json({ message: 'Error updating order status', error });
    }
}

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus
};