const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    title:{type: String, required: true},
    platform:{type: String, required: true, enum:['NES', 'SNES', 'N64', 'Genesis', 'PS1', 'GameBoy', 'Mega Drive', 'Game Boy', 'Master System', 'Dreamcast', 'Game Gear', 'Saturn']},
    price:{type: Number, required: true},
    stock:{type: Number, required: true},
    year:{type: Number, required: true},
    genre:{type: String, required: false},
    imageUrl:{type: String, required: false},
    description:{type: String, required: false}
},{
    timestamps: true
})

const Product = mongoose.model("products", productSchema,"products");
module.exports = Product;