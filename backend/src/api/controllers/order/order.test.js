const Order = require('../../models/order');
const { createOrder, getOrders, getOrderById, updateOrderStatus } = require('./order');

jest.mock('../../models/order', () =>{
    const MockOrder = jest.fn().mockImplementation((data) => ({
        ...data,
        save: jest.fn().mockResolvedValue(true)
    }));

    MockOrder.create = jest.fn();
    MockOrder.find = jest.fn();
    MockOrder.findOne = jest.fn();
    MockOrder.findOneAndUpdate = jest.fn();
    MockOrder.findById = jest.fn();
    return MockOrder;
});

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
            products: [{ productId: 'product-id-123', quantity: 2 }],
            totalPrice: 100,
            shippingAddress: '123 Main St'
        };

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
});