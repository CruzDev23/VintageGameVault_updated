const request = require('supertest');
const app = require('../../../../app');
const Subscription = require('../../models/subscription');

jest.mock('../../models/subscription', () => ({
	exists: jest.fn(),
	create: jest.fn(),
	find: jest.fn(),
	findById: jest.fn(),
	findOne: jest.fn(),
	findByIdAndUpdate: jest.fn(),
	findByIdAndDelete: jest.fn()
}));

const postSubscription = (email) =>
	request(app)
		.post('/api/v1/subscriptions')
		.send(email === undefined ? {} : { email });

describe('POST /api/v1/subscriptions', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return 201 when subscription is created successfully', async () => {
		Subscription.exists.mockResolvedValue(false);
		Subscription.create.mockResolvedValue({
			_id: 'sub-1',
			email: 'test@example.com'
		});

		const res = await postSubscription('  TEST@Example.COM ');

		expect(res.status).toBe(201);
		expect(Subscription.exists).toHaveBeenCalledWith({ email: 'test@example.com' });
		expect(Subscription.create).toHaveBeenCalledWith({ email: 'test@example.com' });
		expect(res.body).toHaveProperty('message', 'Subscription created successfully');
		expect(res.body.subscription).toHaveProperty('email', 'test@example.com');
	});

	it.each([
		[undefined, 'Email is required'],
		['invalid-email', 'Invalid email format']
	])('should return 400 for invalid input: %p', async (email, message) => {
		const res = await postSubscription(email);

		expect(res.status).toBe(400);
		expect(res.body).toHaveProperty('message', message);
		expect(Subscription.exists).not.toHaveBeenCalled();
		expect(Subscription.create).not.toHaveBeenCalled();
	});

	it('should return 409 when email is already subscribed', async () => {
		Subscription.exists.mockResolvedValue(true);

		const res = await postSubscription('test@example.com');

		expect(res.status).toBe(409);
		expect(res.body).toHaveProperty('message', 'Email is already subscribed');
		expect(Subscription.exists).toHaveBeenCalledWith({ email: 'test@example.com' });
		expect(Subscription.create).not.toHaveBeenCalled();
	});

	it('should return 500 when an unexpected error occurs', async () => {
		Subscription.exists.mockRejectedValue(new Error('DB error'));

		const res = await postSubscription('test@example.com');

		expect(res.status).toBe(500);
		expect(res.body).toHaveProperty('message', 'Error creating subscription');
	});
});

describe('GET /api/v1/subscriptions', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return 200 and list subscriptions', async () => {
		const mockSubscriptions = [{ _id: 'sub-1', email: 'a@test.com' }];
		Subscription.find.mockReturnValue({
			sort: jest.fn().mockResolvedValue(mockSubscriptions)
		});

		const res = await request(app).get('/api/v1/subscriptions');

		expect(res.status).toBe(200);
		expect(res.body).toEqual(mockSubscriptions);
	});

	it('should return 500 when retrieving subscriptions fails', async () => {
		Subscription.find.mockImplementation(() => {
			throw new Error('DB error');
		});

		const res = await request(app).get('/api/v1/subscriptions');

		expect(res.status).toBe(500);
		expect(res.body).toHaveProperty('message', 'Error retrieving subscriptions');
	});
});

describe('GET /api/v1/subscriptions/:id', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return 200 when subscription exists', async () => {
		Subscription.findById.mockResolvedValue({ _id: 'sub-1', email: 'a@test.com' });

		const res = await request(app).get('/api/v1/subscriptions/sub-1');

		expect(res.status).toBe(200);
		expect(res.body).toHaveProperty('email', 'a@test.com');
	});

	it('should return 404 when subscription does not exist', async () => {
		Subscription.findById.mockResolvedValue(null);

		const res = await request(app).get('/api/v1/subscriptions/sub-404');

		expect(res.status).toBe(404);
		expect(res.body).toHaveProperty('message', 'Subscription not found');
	});
});

describe('PUT /api/v1/subscriptions/:id', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return 200 and update subscription', async () => {
		Subscription.findOne.mockResolvedValue(null);
		Subscription.findByIdAndUpdate.mockResolvedValue({ _id: 'sub-1', email: 'new@test.com' });

		const res = await request(app)
			.put('/api/v1/subscriptions/sub-1')
			.send({ email: ' NEW@Test.com ' });

		expect(res.status).toBe(200);
		expect(res.body).toHaveProperty('message', 'Subscription updated successfully');
		expect(res.body.subscription).toHaveProperty('email', 'new@test.com');
	});

	it('should return 400 for invalid email', async () => {
		const res = await request(app)
			.put('/api/v1/subscriptions/sub-1')
			.send({ email: 'invalid-email' });

		expect(res.status).toBe(400);
		expect(res.body).toHaveProperty('message', 'Invalid email format');
	});

	it('should return 409 for duplicated email', async () => {
		Subscription.findOne.mockResolvedValue({ _id: 'sub-2', email: 'dup@test.com' });

		const res = await request(app)
			.put('/api/v1/subscriptions/sub-1')
			.send({ email: 'dup@test.com' });

		expect(res.status).toBe(409);
		expect(res.body).toHaveProperty('message', 'Email is already subscribed');
	});

	it('should return 404 when subscription to update does not exist', async () => {
		Subscription.findOne.mockResolvedValue(null);
		Subscription.findByIdAndUpdate.mockResolvedValue(null);

		const res = await request(app)
			.put('/api/v1/subscriptions/sub-404')
			.send({ email: 'new@test.com' });

		expect(res.status).toBe(404);
		expect(res.body).toHaveProperty('message', 'Subscription not found');
	});
});

describe('DELETE /api/v1/subscriptions/:id', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return 200 when subscription is deleted', async () => {
		Subscription.findByIdAndDelete.mockResolvedValue({ _id: 'sub-1' });

		const res = await request(app).delete('/api/v1/subscriptions/sub-1');

		expect(res.status).toBe(200);
		expect(res.body).toHaveProperty('message', 'Subscription deleted successfully');
	});

	it('should return 404 when subscription to delete does not exist', async () => {
		Subscription.findByIdAndDelete.mockResolvedValue(null);

		const res = await request(app).delete('/api/v1/subscriptions/sub-404');

		expect(res.status).toBe(404);
		expect(res.body).toHaveProperty('message', 'Subscription not found');
	});
});
