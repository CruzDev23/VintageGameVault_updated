const Order = require('../../models/order');
const Product = require('../../models/product');
const UserGame = require('../../models/userGame');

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
        const includeAllForAdmin = req.userRole === 'admin' && String(req.query.scope || '').toLowerCase() === 'all';
        const query = includeAllForAdmin ? {} : { userId: req.userId };
        const orders = await Order.find(query).populate('products.productId');
        return res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving orders', error });
    }
};

const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const query = req.userRole === 'admin' ? { _id: id } : { _id: id, userId: req.userId };
        const order = await Order.findOne(query).populate('products.productId');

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
        const { id } = req.params;
        const { status } = req.body;
        const query = req.userRole === 'admin' ? { _id: id } : { _id: id, userId: req.userId };

        const updatedOrder = await Order.findOneAndUpdate(
            query,
            { status },
            { new: true, runValidators: true }
        ).populate('products.productId');

        if(!updatedOrder){
            return res.status(404).json({ message: 'Order not found' });
        };
        if (status === 'cancelled' && updatedOrder) {
            const userId = updatedOrder.userId;
            const productIds = updatedOrder.products.map(p => p.productId?._id || p.productId);
            await UserGame.deleteMany({ userId, gameId: { $in: productIds } });
        }
        return res.json(updatedOrder);
    } catch (error) {
        return res.status(500).json({ message: 'Error updating order status', error });
    }
}

const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const query = req.userRole === 'admin' ? { _id: id } : { _id: id, userId: req.userId };

        const deletedOrder = await Order.findOneAndDelete(query);

        if (!deletedOrder) {
            return res.status(404).json({ message: 'Order not found' });
        }

        return res.json({
            message: 'Order deleted successfully',
            order: deletedOrder
        });
    } catch (error) {
        return res.status(500).json({ message: 'Error deleting order', error });
    }
}

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
    deleteOrder
};