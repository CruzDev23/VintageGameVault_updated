const request = require('supertest');
const app = require('../../../../app');
const Order = require('../../models/order');

jest.mock('../../models/order', () => ({
    find: jest.fn(),
    create: jest.fn(),
    findOneAndDelete: jest.fn()
}));

jest.mock('../../../middlewares/authUser/authUser', () => (req, res, next) => {
    req.userId = 'mock-user-id';
    next();
});

describe('GET /api/v1/orders', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return 200 and a list of orders', async () => {
        const mockOrders = [
            { _id: '1', userId: 'mock-user-id', totalPrice: 50, status: 'pending' },
            { _id: '2', userId: 'mock-user-id', totalPrice: 30, status: 'shipped' }
        ];

        Order.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockOrders)
        });

        const res = await request(app).get('/api/v1/orders');

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(2);
    });

    it('should return 200 with empty array when no orders exist', async () => {
        Order.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue([])
        });

        const res = await request(app).get('/api/v1/orders');

        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it('should return 500 if there is a server error', async () => {
        Order.find.mockReturnValue({
            populate: jest.fn().mockRejectedValue(new Error('DB error'))
        });

        const res = await request(app).get('/api/v1/orders');

        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty('message', 'Error retrieving orders');
    });
});

describe('DELETE /api/v1/orders/:id', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return 200 when order is deleted successfully', async () => {
        Order.findOneAndDelete.mockResolvedValue({ _id: 'order-1', userId: 'mock-user-id' });

        const res = await request(app).delete('/api/v1/orders/order-1');

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('message', 'Order deleted successfully');
        expect(res.body.order).toHaveProperty('_id', 'order-1');
    });

    it('should return 404 when order is not found', async () => {
        Order.findOneAndDelete.mockResolvedValue(null);

        const res = await request(app).delete('/api/v1/orders/order-404');

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('message', 'Order not found');
    });
});
