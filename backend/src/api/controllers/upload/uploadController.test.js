const request = require('supertest');
const express = require('express');
const cloudinary = require('../../../config/cloudinary');
const { uploadImage } = require('./uploadController');

jest.mock('../../../config/cloudinary', () => ({
  uploader: {
    upload_stream: jest.fn()
  }
}));

describe('uploadImage', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.post('/upload', uploadImage);
  });

  it('should return 500 if cloudinary fails', async () => {
    const mockStream = (options, cb) => {
      process.nextTick(() => cb(new Error('fail'), null));
      return { end: jest.fn() };
    };
    cloudinary.uploader.upload_stream.mockImplementation(mockStream);

    const res = await request(app)
      .post('/upload')
      .attach('image', Buffer.from('test'), 'test.jpg');

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('message', 'Cloudinary upload error');
  });
});
