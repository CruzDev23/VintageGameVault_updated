const productRouter = require('express').Router();
const { addProduct, viewingProducts, getProductById, updateProduct, deleteProduct } = require('../controllers/product/product');
const authProduct = require('../../middlewares/authProduct/authProduct');

productRouter.post('/', authProduct, addProduct);
productRouter.get('/', viewingProducts);
productRouter.get('/:id', getProductById);
productRouter.put('/:id', authProduct, updateProduct);
productRouter.delete('/:id', authProduct, deleteProduct);

module.exports = productRouter;