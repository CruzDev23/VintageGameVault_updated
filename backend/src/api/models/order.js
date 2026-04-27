const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId:{type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true},
    products:[{
        productId:{type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true},
        quantity:{type: Number, required: true, default: 1},
        price:{type: Number, required: true}
    }],
    totalPrice:{type: Number, required: true},
    status:{type: String, enum:['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending'},
    shippingAddress:{type: String, required: true},
    orderDate:{type: Date, default: Date.now},
},{
    timestamps: true
});

const Order = mongoose.model("orders", orderSchema, "orders");
module.exports = Order;