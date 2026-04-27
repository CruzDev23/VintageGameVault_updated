const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username:{type: String, required: true, unique: true},
    email:{type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match:[/^\S+@\S+\.\S+$/, 'Invalid email format']},
    password:{type: String, required: true},
    img:{type: String, required: false},
},{
    timestamps: true
});

const User = mongoose.model("users", userSchema,"users");
module.exports = User;