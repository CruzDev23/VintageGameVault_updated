const Order = require('../../models/order');
const Product = require('../../models/product');
const { createOrder, getOrders, getOrderById, updateOrderStatus, deleteOrder } = require('./order');

jest.mock('../../models/order', () =>{
    const MockOrder = jest.fn().mockImplementation((data) => ({
        ...data,
        save: jest.fn().mockResolvedValue(true)
    }));

    MockOrder.create = jest.fn();
    MockOrder.find = jest.fn();
    MockOrder.findOne = jest.fn();
    MockOrder.findOneAndUpdate = jest.fn();
    MockOrder.findOneAndDelete = jest.fn();
    MockOrder.findById = jest.fn();
    return MockOrder;
});

jest.mock('../../models/product', () => ({
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn()
}));

describe('Order Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it(`Should create an order successfully`, async () =>{
        const req = {
            userId: 'user-id-123',
            body: {
                products: [{ productId: 'product-id-123', quantity: 2 }],
                totalPrice: 100,
                shippingAddress: '123 Main St'
                }
        };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const createdOrder = {
            _id: 'order-id-123',
            userId: 'user-id-123',
            products: [{ productId: 'product-id-123', quantity: 2, price: 50 }],
            totalPrice: 100,
            shippingAddress: '123 Main St'
        };

        Product.findById.mockResolvedValue({ _id: 'product-id-123', title: 'Game', stock: 10 });
        Product.findByIdAndUpdate.mockResolvedValue({});
        Order.create.mockResolvedValue(createdOrder);

        await createOrder(req, res);

        expect(Order.create).toHaveBeenCalledWith({
            userId: 'user-id-123',
            products: [{ productId: 'product-id-123', quantity: 2 }],
            totalPrice: 100,
            shippingAddress: '123 Main St'
        });
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(createdOrder);
    });

    it(`Should get orders for a user successfully`, async () => {
        const req = {
            userId: 'user-id-123'
        };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const userOrders = [
            {
                _id: 'order-id-123',
                userId: 'user-id-123',
                products: [{ productId: 'product-id-123', quantity: 2 }],
                totalPrice: 100,
                shippingAddress: '123 Main St'
            }
        ];

        Order.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue(userOrders)
        });

        await getOrders(req, res);

        expect(Order.find).toHaveBeenCalledWith({ userId: 'user-id-123' });
        expect(res.json).toHaveBeenCalledWith(userOrders);
    });

    it('Should get all orders when requester is admin', async () => {
        const req = {
            userId: 'admin-id-123',
            userRole: 'admin'
        };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        Order.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue([])
        });

        await getOrders(req, res);

        expect(Order.find).toHaveBeenCalledWith({});
        expect(res.json).toHaveBeenCalledWith([]);
    });

    it(`Sould get the order by id successfully`, async () =>{
            const req = {
                userId: 'user-id-123',
                params: {
                    id: 'order-id-123'
                }
            };
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            const order = {
                _id: 'order-id-123',
                userId: 'user-id-123',
                products: [{ productId: 'product-id-123', quantity: 2 }],
                totalPrice: 100,
                shippingAddress: '123 Main St'
            };

            Order.findOne.mockReturnValue({
                populate: jest.fn().mockResolvedValue(order)
            });

            await getOrderById(req, res);

            expect(Order.findOne).toHaveBeenCalledWith({ _id: 'order-id-123', userId: 'user-id-123' });
            expect(res.json).toHaveBeenCalledWith(order);
    });

    it(`Should update order status successfully`, async () => {
        const req = {
            userId: 'user-id-123',
            params: {
                id: 'order-id-123'
            },
            body: {
                status: 'shipped'
            }
        };
            
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const updatedOrder = {
            _id: 'order-id-123',
            userId: 'user-id-123',
            products: [{ productId: 'product-id-123', quantity: 2 }],
            totalPrice: 100,
            shippingAddress: '123 Main St',
            status: 'shipped'
        };

        Order.findOneAndUpdate.mockReturnValue({
            populate: jest.fn().mockResolvedValue(updatedOrder)
        });

        await updateOrderStatus(req, res);

        expect(Order.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: 'order-id-123', userId: 'user-id-123' },
            { status: 'shipped' },
            { new: true, runValidators: true }
        );
        expect(res.json).toHaveBeenCalledWith(updatedOrder);
    });

    it('Should update any order status when requester is admin', async () => {
        const req = {
            userId: 'admin-id-123',
            userRole: 'admin',
            params: {
                id: 'order-id-123'
            },
            body: {
                status: 'delivered'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        Order.findOneAndUpdate.mockReturnValue({
            populate: jest.fn().mockResolvedValue({ _id: 'order-id-123', status: 'delivered' })
        });

        await updateOrderStatus(req, res);

        expect(Order.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: 'order-id-123' },
            { status: 'delivered' },
            { new: true, runValidators: true }
        );
    });

    it('Should delete an order successfully', async () => {
        const req = {
            userId: 'user-id-123',
            params: {
                id: 'order-id-123'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const deletedOrder = {
            _id: 'order-id-123',
            userId: 'user-id-123'
        };

        Order.findOneAndDelete.mockResolvedValue(deletedOrder);

        await deleteOrder(req, res);

        expect(Order.findOneAndDelete).toHaveBeenCalledWith({ _id: 'order-id-123', userId: 'user-id-123' });
        expect(res.json).toHaveBeenCalledWith({
            message: 'Order deleted successfully',
            order: deletedOrder
        });
    });

    it('Should delete any order when requester is admin', async () => {
        const req = {
            userId: 'admin-id-123',
            userRole: 'admin',
            params: {
                id: 'order-id-123'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        Order.findOneAndDelete.mockResolvedValue({ _id: 'order-id-123' });

        await deleteOrder(req, res);

        expect(Order.findOneAndDelete).toHaveBeenCalledWith({ _id: 'order-id-123' });
        expect(res.json).toHaveBeenCalledWith({
            message: 'Order deleted successfully',
            order: { _id: 'order-id-123' }
        });
    });
});