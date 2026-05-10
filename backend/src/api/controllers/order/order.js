const Order = require('../../models/order');
const Product = require('../../models/product');


const createOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { products, totalPrice, shippingAddress } = req.body;

        for (const item of products) {
            const product = await Product.findById(item.productId);
            if (!product) {
                return res.status(404).json({ message: `Product not found: ${item.productId}` });
            }
            if (item.quantity > product.stock) {
                return res.status(400).json({ message: `Not enough stock for product: ${product.title}` });
            }
        }

        for (const item of products) {
            await Product.findByIdAndUpdate(
                item.productId,
                { $inc: { stock: -item.quantity } },
                { new: true }
            );
        }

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