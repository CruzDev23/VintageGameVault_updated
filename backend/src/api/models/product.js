const mongoose = require('mongoose');
const { VALID_PLATFORMS } = require('../../constants/platforms');

const productSchema = new mongoose.Schema({
    title:{type: String, required: true},
    platform:{type: String, required: true, enum: VALID_PLATFORMS},
    price:{type: Number, required: true},
    stock:{type: Number, required: true},
    year:{type: Number, required: true},
    createdBy:{type: mongoose.Schema.Types.ObjectId, ref: 'users'},
    genre:{type: String, required: false},
    imageUrl:{type: String, required: false},
    description:{type: String, required: false}
},{
    timestamps: true
})

const Product = mongoose.model("products", productSchema,"products");
module.exports = Product;