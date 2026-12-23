const express = require('express');
const profileController = require('../controllers/profileController');
const multerMiddleware = require('../middlewares/multerMiddleware');

const router = express.Router();

// Create profile (supports optional JPG/PNG file upload under field "profileImage")
router.post('/', multerMiddleware.single('profileImage'), profileController.createProfile);

// Get all profiles
router.get('/', profileController.getAllProfiles);

// Get single profile by ID
router.get('/:id', profileController.getProfileById);

// Update profile by ID (supports optional JPG/PNG file upload under field "profileImage")
router.put('/:id', multerMiddleware.single('profileImage'), profileController.updateProfile);

// Delete profile by ID
router.delete('/:id', profileController.deleteProfile);

module.exports = router;
