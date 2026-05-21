const express = require('express');
const router = express.Router();

const { uploadImage } = require('../controllers/upload/uploadController');
const authUser = require('../../middlewares/authUser/authUser');
const authorizeRoles = require('../../middlewares/authorizeRoles/authorizeRoles');

router.post('/', authUser, authorizeRoles('admin'), uploadImage);

module.exports = router;
