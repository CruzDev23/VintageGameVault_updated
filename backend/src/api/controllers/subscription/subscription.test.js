const Subscription = require('../../models/subscription');
const {
	subscribe,
	getSubscriptions,
	getSubscriptionById,
	updateSubscription,
	unsubscribe
} = require('./subscription');

jest.mock('../../models/subscription', () => ({
	exists: jest.fn(),
	create: jest.fn(),
	find: jest.fn(),
	findById: jest.fn(),
	findOne: jest.fn(),
	findByIdAndUpdate: jest.fn(),
	findByIdAndDelete: jest.fn()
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

	it('should return all subscriptions', async () => {
		const req = {};
		const res = makeRes();
		const list = [{ _id: 'sub-1', email: 'a@test.com' }];

		Subscription.find.mockReturnValue({
			sort: jest.fn().mockResolvedValue(list)
		});

		await getSubscriptions(req, res);

		expect(res.status).toHaveBeenCalledWith(200);
		expect(res.json).toHaveBeenCalledWith(list);
	});

	it('should return subscription by id', async () => {
		const req = { params: { id: 'sub-1' } };
		const res = makeRes();

		Subscription.findById.mockResolvedValue({ _id: 'sub-1', email: 'a@test.com' });

		await getSubscriptionById(req, res);

		expect(res.status).toHaveBeenCalledWith(200);
		expect(res.json).toHaveBeenCalledWith({ _id: 'sub-1', email: 'a@test.com' });
	});

	it('should return 404 when subscription by id is not found', async () => {
		const req = { params: { id: 'sub-404' } };
		const res = makeRes();

		Subscription.findById.mockResolvedValue(null);

		await getSubscriptionById(req, res);

		expect(res.status).toHaveBeenCalledWith(404);
		expect(res.json).toHaveBeenCalledWith({ message: 'Subscription not found' });
	});

	it('should update a subscription', async () => {
		const req = { params: { id: 'sub-1' }, body: { email: ' NEW@Test.com ' } };
		const res = makeRes();

		Subscription.findOne.mockResolvedValue(null);
		Subscription.findByIdAndUpdate.mockResolvedValue({ _id: 'sub-1', email: 'new@test.com' });

		await updateSubscription(req, res);

		expect(res.status).toHaveBeenCalledWith(200);
		expect(res.json).toHaveBeenCalledWith({
			message: 'Subscription updated successfully',
			subscription: { _id: 'sub-1', email: 'new@test.com' }
		});
	});

	it('should return 409 when updating with duplicated email', async () => {
		const req = { params: { id: 'sub-1' }, body: { email: 'dup@test.com' } };
		const res = makeRes();

		Subscription.findOne.mockResolvedValue({ _id: 'sub-2', email: 'dup@test.com' });

		await updateSubscription(req, res);

		expect(res.status).toHaveBeenCalledWith(409);
		expect(res.json).toHaveBeenCalledWith({ message: 'Email is already subscribed' });
	});

	it('should delete a subscription', async () => {
		const req = { params: { id: 'sub-1' } };
		const res = makeRes();

		Subscription.findByIdAndDelete.mockResolvedValue({ _id: 'sub-1' });

		await unsubscribe(req, res);

		expect(res.status).toHaveBeenCalledWith(200);
		expect(res.json).toHaveBeenCalledWith({ message: 'Subscription deleted successfully' });
	});

	it('should return 404 when deleting a non-existing subscription', async () => {
		const req = { params: { id: 'sub-404' } };
		const res = makeRes();

		Subscription.findByIdAndDelete.mockResolvedValue(null);

		await unsubscribe(req, res);

		expect(res.status).toHaveBeenCalledWith(404);
		expect(res.json).toHaveBeenCalledWith({ message: 'Subscription not found' });
	});
});
