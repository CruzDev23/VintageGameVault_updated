const request = require('supertest');
const app = require('../../../../app');
const Subscription = require('../../models/subscription');

jest.mock('../../models/subscription', () => ({
	exists: jest.fn(),
	create: jest.fn()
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
