const express = require('express');
const multer = require('multer');
const cloudinary = require('../../config/cloudinary');
const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });


router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const uploadOptions = { folder: 'vintage-game-vault' };

  const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
    if (error) {
      return res.status(500).json({ message: 'Cloudinary upload error', error });
    }
    res.status(200).json({ url: result.secure_url });
  });

  stream.end(req.file.buffer);
});

module.exports = router;
