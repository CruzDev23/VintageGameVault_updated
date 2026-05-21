const mongoose = require('mongoose');

const userGameSchema = new mongoose.Schema({
    userId:{type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true},
    gameId:{type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true, alias: 'productId'},
    status:{type: String, enum:['owned', 'wishlisted', 'sold'], default: 'owned'},
    dateAcquired:{type: Date, default: Date.now},
},{
    timestamps: true
});

const UserGame = mongoose.model("userGames", userGameSchema, "userGames");
module.exports = UserGame;