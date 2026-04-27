const request = require('supertest');
const app = require('../../../../app');
const Product = require('../../models/product');

jest.mock('../../models/product', () => ({
    find: jest.fn()
}));

describe('GET /api/v1/products', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return 200 and a list of products', async () => {
        const mockProducts = [
            { _id: '1', title: 'Super Mario', platform: 'NES', price: 25, stock: 10, year: 1985 },
            { _id: '2', title: 'Sonic', platform: 'Genesis', price: 15, stock: 5, year: 1991 }
        ];

        Product.find.mockReturnValue({
            sort: jest.fn().mockResolvedValue(mockProducts)
        });

        const res = await request(app).get('/api/v1/products');

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('message', 'Products retrieved successfully');
        expect(res.body).toHaveProperty('count', 2);
        expect(Array.isArray(res.body.products)).toBe(true);
    });

    it('should return 200 with empty array when no products exist', async () => {
        Product.find.mockReturnValue({
            sort: jest.fn().mockResolvedValue([])
        });

        const res = await request(app).get('/api/v1/products');

        expect(res.status).toBe(200);
        expect(res.body.count).toBe(0);
        expect(res.body.products).toEqual([]);
    });

    it('should return 500 if there is a server error', async () => {
        Product.find.mockReturnValue({
            sort: jest.fn().mockRejectedValue(new Error('DB error'))
        });

        const res = await request(app).get('/api/v1/products');

        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty('message', 'Error retrieving products');
    });
});
