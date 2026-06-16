const productRouter = require('express').Router();
const { addProduct, viewingProducts, getProductById, updateProduct, reduceProduct } = require('../controllers/product/product');
const authUser = require('../../middlewares/authUser/authUser');
const authorizeRoles = require('../../middlewares/authorizeRoles/authorizeRoles');

productRouter.post('/', authUser, authorizeRoles('admin'), addProduct);
productRouter.get('/', viewingProducts);
productRouter.get('/:id', getProductById);
productRouter.put('/:id', authUser, authorizeRoles('admin'), updateProduct);
productRouter.delete('/:id', authUser, authorizeRoles('admin'), reduceProduct);

module.exports = productRouter;