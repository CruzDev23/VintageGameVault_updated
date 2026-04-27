const Subscription = require('../../models/subscription');
const { subscribe } = require('./subscription');

jest.mock('../../models/subscription', () => ({
	exists: jest.fn(),
	create: jest.fn()
}));

const makeReq = (email) => ({ body: email === undefined ? {} : { email } });
const makeRes = () => ({
	status: jest.fn().mockReturnThis(),
	json: jest.fn()
});

describe('Subscription Controller', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should create a subscription successfully', async () => {
		const req = makeReq('  TEST@Example.COM ');
		const res = makeRes();

		const createdSubscription = {
			_id: 'subscription-id-1',
			email: 'test@example.com'
		};

		Subscription.exists.mockResolvedValue(false);
		Subscription.create.mockResolvedValue(createdSubscription);

		await subscribe(req, res);

		expect(Subscription.exists).toHaveBeenCalledWith({ email: 'test@example.com' });
		expect(Subscription.create).toHaveBeenCalledWith({ email: 'test@example.com' });
		expect(res.status).toHaveBeenCalledWith(201);
		expect(res.json).toHaveBeenCalledWith({
			message: 'Subscription created successfully',
			subscription: createdSubscription
		});
	});

	it.each([
		[undefined, 'Email is required'],
		['invalid-email', 'Invalid email format']
	])('should return 400 for invalid input: %p', async (email, expectedMessage) => {
		const req = makeReq(email);
		const res = makeRes();

		await subscribe(req, res);

		expect(res.status).toHaveBeenCalledWith(400);
		expect(res.json).toHaveBeenCalledWith({ message: expectedMessage });
		expect(Subscription.exists).not.toHaveBeenCalled();
		expect(Subscription.create).not.toHaveBeenCalled();
	});

	it('should return 409 when email is already subscribed', async () => {
		const req = makeReq('test@example.com');
		const res = makeRes();

		Subscription.exists.mockResolvedValue(true);

		await subscribe(req, res);

		expect(Subscription.exists).toHaveBeenCalledWith({ email: 'test@example.com' });
		expect(res.status).toHaveBeenCalledWith(409);
		expect(res.json).toHaveBeenCalledWith({ message: 'Email is already subscribed' });
		expect(Subscription.create).not.toHaveBeenCalled();
	});

	it('should return 500 when an unexpected error occurs', async () => {
		const req = makeReq('test@example.com');
		const res = makeRes();

		Subscription.exists.mockRejectedValue(new Error('Database failure'));

		await subscribe(req, res);

		expect(res.status).toHaveBeenCalledWith(500);
		expect(res.json).toHaveBeenCalledWith({ message: 'Error creating subscription' });
	});
});
