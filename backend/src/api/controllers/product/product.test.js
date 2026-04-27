const Product = require('../../models/product');
const { addProduct, viewingProducts, updateProduct, deleteProduct } = require('./product');

jest.mock('../../models/product', () => {
    const MockProduct = jest.fn().mockImplementation((data) => ({
        _id: data?._id || 'mock-product-id',
        ...data,
        save: jest.fn().mockResolvedValue({
            _id: data?._id || 'mock-product-id',
            ...data
        })
    }));

    MockProduct.create = jest.fn();
    MockProduct.find = jest.fn();
    MockProduct.findById = jest.fn();
    MockProduct.findByIdAndUpdate = jest.fn();
    MockProduct.findByIdAndDelete = jest.fn();

    return MockProduct;
});


describe('Product Controller', () =>{
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it(`should add a product successfully`, async () =>{
        const req = {
            body: {
                title: 'Test Product',
                platform: 'PS1',
                price: 19.99,
                stock: 100,
                year: 1999,
                genre: 'Action'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await addProduct(req, res);

        expect(Product).toHaveBeenCalledWith({
            title: 'Test Product',
            platform: 'PS1',
            price: 19.99,
            stock: 100,
            year: 1999,
            genre: 'Action'
        });

        const createdProduct = Product.mock.results[0].value;
        expect(createdProduct.save).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Product added successfully',
            product: createdProduct
        });
    });

    it(`Should view the products successfully`, async () =>{
        const req = {
            query: {
                platform: 'PS1',
                genre: 'Action'
            }
        };

        const res ={
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const mockProducts =[
            {
                _id: 'mock-product-id',
                title: 'Test Product',
                platform: 'PS1',
                price: 19.99,
                stock: 100,
                year: 1999,
                genre: 'Action',
                imageUrl: 'http://example.com/image.jpg',
                description: 'A test product'
            }
        ];

        const sortMock = jest.fn().mockResolvedValue(mockProducts);
        Product.find.mockReturnValue({ sort: sortMock });

        await viewingProducts(req, res);

        expect(Product.find).toHaveBeenCalledWith({
            platform: 'PS1',
            genre: 'Action'
        });
        expect(sortMock).toHaveBeenCalledWith({ createdAt: -1 });

        expect(res.json).toHaveBeenCalledWith({
            message: 'Products retrieved successfully',
            count: mockProducts.length,
            products: mockProducts
        });
    });

    it(`Should update the product successfully`, async () =>{
        const req ={
            params: {
                id: 'mock-product-id',
            },
            body: {
                title: 'Updated Product',
                platform: 'PS1',
                price: 29.99,
                stock: 50,
                year: 2000,
                genre: 'Adventure'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const updatedProduct = {
            _id: 'mock-product-id',
            title: 'Updated Product',
            platform: 'PS1',
            price: 29.99,
            stock: 50,
            year: 2000,
            genre: 'Adventure'
        };

        Product.findByIdAndUpdate.mockResolvedValue(updatedProduct);

        await updateProduct(req, res);

        expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(
            'mock-product-id',
            {
                title: 'Updated Product',
                platform: 'PS1',
                price: 29.99,
                stock: 50,
                year: 2000,
                genre: 'Adventure'
            },
            { new: true, runValidators: true }
        );

        expect(res.json).toHaveBeenCalledWith({
            message: 'Product updated successfully',
            product: updatedProduct
        });
    });

    it(`Should delete the product successfully`, async () =>{
        const req={
            params: {
                id: 'mock-product-id'
            },
        };

        const res={
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const deletedProduct = {
            _id: 'mock-product-id',
            title: 'Deleted Product',
        };

        Product.findByIdAndDelete.mockResolvedValue(deletedProduct);
        await deleteProduct(req, res);

        expect(Product.findByIdAndDelete).toHaveBeenCalledWith('mock-product-id');
        expect(res.json).toHaveBeenCalledWith({
            message: 'Product deleted successfully',
            product: deletedProduct
        });
    })
});

