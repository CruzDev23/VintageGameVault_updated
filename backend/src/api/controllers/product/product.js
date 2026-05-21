const Product = require('../../models/product');
const { VALID_PLATFORMS } = require('../../../constants/platforms');

const addProduct = async (req, res) => {
    try {
        const userId = req.userId;
        const { title, platform, price, stock, year, genre, imageUrl, description } = req.body;

        if (
            title == null ||
            platform == null ||
            price == null ||
            stock == null ||
            year == null
        ) {
            return res.status(400).json({ message: 'Title, platform, price, stock, and year are required' });
        }

        if (!VALID_PLATFORMS.includes(platform)) {
            return res.status(400).json({ message: 'Invalid platform' });
        }

        if (price <= 0 || stock < 0) {
            return res.status(400).json({ message: 'Price must be positive and stock cannot be negative' });
        }


        const existingProduct = await Product.findOne({ title, platform });
        if (existingProduct) {
            existingProduct.stock += stock;
            if (price) existingProduct.price = price;
            if (year) existingProduct.year = year;
            if (genre) existingProduct.genre = genre;
            if (imageUrl) existingProduct.imageUrl = imageUrl;
            if (description) existingProduct.description = description;
            await existingProduct.save();
            return res.status(200).json({
                message: 'Product stock updated',
                product: existingProduct
            });
        }


        const newProduct = new Product({
            title,
            platform,
            price,
            stock,
            year,
            createdBy: userId,
            genre,
            imageUrl,
            description
        });

        await newProduct.save();

        res.status(201).json({
            message: 'Product added successfully',
            product: newProduct
        });

    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({ message: 'Error adding product' });
    }
};

const viewingProducts = async (req, res) => {
    try {
        const { platform, minPrice, maxPrice, genre, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

        const filter = {};
        if (platform) filter.platform = platform;
        if (genre) filter.genre = genre;
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const products = await Product.find(filter).sort(sort);

        res.json({
            message: 'Products retrieved successfully',
            count: products.length,
            products
        });

    } catch (error) {
        console.error('View products error:', error);
        res.status(500).json({ message: 'Error retrieving products' });
    }
};

const updateProduct = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const { title, platform, price, stock, year, genre, imageUrl, description } = req.body;


        const updateData = {};
        if (title) updateData.title = title;
        if (platform) {
            if (!VALID_PLATFORMS.includes(platform)) {
                return res.status(400).json({ message: 'Invalid platform' });
            }
            updateData.platform = platform;
        }
        if (price !== undefined) {
            if (price <= 0) {
                return res.status(400).json({ message: 'Price must be positive' });
            }
            updateData.price = price;
        }
        if (stock !== undefined) {
            if (stock < 0) {
                return res.status(400).json({ message: 'Stock cannot be negative' });
            }
            updateData.stock = stock;
        }
        if (year) updateData.year = year;
        if (genre !== undefined) updateData.genre = genre;
        if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
        if (description !== undefined) updateData.description = description;


        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: 'At least one field must be provided for update' });
        }

    
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (String(product.createdBy) !== String(userId)) {
            return res.status(403).json({ message: 'You can only edit your own products' });
        }

        const updatedProduct = await Product.findOneAndUpdate(
            { _id: id, createdBy: userId },
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({
            message: 'Product updated successfully',
            product: updatedProduct
        });

    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ message: 'Error updating product' });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({
            message: 'Product retrieved successfully',
            product
        });

    } catch (error) {
        console.error('Get product by ID error:', error);
        res.status(500).json({ message: 'Error retrieving product' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (String(product.createdBy) !== String(userId)) {
            return res.status(403).json({ message: 'You can only delete your own products' });
        }

        const deletedProduct = await Product.findOneAndDelete({ _id: id, createdBy: userId });

        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({
            message: 'Product deleted successfully',
            product: deletedProduct
        });

    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ message: 'Error deleting product' });
    }
};

module.exports = {
    addProduct,
    viewingProducts,
    updateProduct,
    getProductById,
    deleteProduct
};