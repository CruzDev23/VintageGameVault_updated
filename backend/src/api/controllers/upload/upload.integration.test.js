const request = require('supertest');
const app = require('../../../../app');
const cloudinary = require('../../../config/cloudinary');

jest.mock('../../../config/cloudinary', () => ({
	uploader: {
		upload_stream: jest.fn()
	}
}));

jest.mock('../../../middlewares/authUser/authUser', () => (req, res, next) => {
	req.userId = 'mock-admin-id';
	req.userRole = 'admin';
	next();
});

describe('POST /api/v1/upload', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should return 400 if no file is uploaded', async () => {
		const res = await request(app).post('/api/v1/upload');

		expect(res.status).toBe(400);
		expect(res.body).toHaveProperty('message', 'No file uploaded');
	});

	it('should return 200 and uploaded image url', async () => {
		cloudinary.uploader.upload_stream.mockImplementation((options, cb) => {
			process.nextTick(() => cb(null, { secure_url: 'http://test.com/uploaded-image.jpg' }));
			return { end: jest.fn() };
		});

		const res = await request(app)
			.post('/api/v1/upload')
			.attach('image', Buffer.from('fake-image-content'), 'image.jpg');

		expect(cloudinary.uploader.upload_stream).toHaveBeenCalledWith(
			{ folder: 'vintage-game-vault' },
			expect.any(Function)
		);
		expect(res.status).toBe(200);
		expect(res.body).toHaveProperty('url', 'http://test.com/uploaded-image.jpg');
	});
});
