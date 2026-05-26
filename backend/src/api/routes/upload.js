const express = require('express');
const router = express.Router();

const { uploadImage } = require('../controllers/upload/uploadController');
const authUser = require('../../middlewares/authUser/authUser');

router.post('/', authUser, uploadImage);

module.exports = router;
