const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const multerMiddleware = require('../middlewares/multerMiddleware');

const router = express.Router();

// Auth routes
router.post('/register', userController.registerController);
router.post('/login', userController.loginController);
router.post('/google-login', userController.googleLoginController);

// Protected user profile CRUD routes
router.get('/user/:id', authMiddleware, userController.getUserController);
router.put('/user/:id', authMiddleware, multerMiddleware.single('picture'), userController.userEditController);
router.delete('/user/:id', authMiddleware, userController.deleteUserController);

module.exports = router;
