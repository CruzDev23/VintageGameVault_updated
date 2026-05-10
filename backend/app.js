const express = require('express');
const cors = require('cors');
const userRouter = require('./src/api/routes/user');
const productRouter = require('./src/api/routes/product');
const userGameRouter = require('./src/api/routes/userGame');
const orderRouter = require('./src/api/routes/order');


const uploadRouter = require('./src/api/routes/upload');
const app = express();

app.use(cors());
app.use(express.json());


app.use('/api/v1/users', userRouter);
app.use('/api/v1/products', productRouter);
app.use('/api/v1/user-games', userGameRouter);
app.use('/api/v1/orders', orderRouter);
app.use('/api/v1/subscriptions', require('./src/api/routes/subscription'));
app.use('/api/v1/upload', uploadRouter);

app.use('/hello', (req, res) => {
	return res.status(200).json({ message: 'Server up and running' });
});

module.exports = app;
