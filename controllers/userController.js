const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const users = require('../models/userModel');
const AppError = require('../utils/AppError');
const { deleteUploadedFile } = require('../utils/fileHelper');

const sanitizeUser = (userDoc) => {
    const userObj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
    delete userObj.password;
    return userObj;
};

// Register
exports.registerController = async (req, res, next) => {
    try {
        const { username, email, password } = req.body || {};

        if (!username || !email || !password) {
            return next(new AppError('Username, email, and password are required.', 400));
        }

        const existingUser = await users.findOne({ email });
        if (existingUser) {
            return next(new AppError('User already exists. Please login.', 400));
        }

        const encryptedPassword = await bcrypt.hash(password, 10);
        const newUser = await users.create({
            username,
            email,
            password: encryptedPassword,
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: sanitizeUser(newUser),
        });
    } catch (error) {
        next(error);
    }
};

// Login
exports.loginController = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return next(new AppError('Email and password are required.', 400));
        }

        const existingUser = await users.findOne({ email });
        if (!existingUser) {
            return next(new AppError('Invalid email or password.', 401));
        }

        const isPasswordMatch = await bcrypt.compare(password, existingUser.password);
        if (!isPasswordMatch) {
            return next(new AppError('Invalid email or password.', 401));
        }

        const token = jwt.sign(
            { userMail: existingUser.email, role: existingUser.role },
            process.env.JWTSECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: sanitizeUser(existingUser),
                token,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Google Login
exports.googleLoginController = async (req, res, next) => {
    try {
        const { email, password, username, picture } = req.body || {};

        if (!email || !password || !username) {
            return next(new AppError('Username, email, and password are required.', 400));
        }

        const existingUser = await users.findOne({ email });
        let user;

        if (existingUser) {
            if (picture !== undefined) existingUser.picture = picture;
            await existingUser.save();
            user = existingUser;
        } else {
            const encryptedPassword = await bcrypt.hash(password, 10);
            user = await users.create({
                username,
                email,
                password: encryptedPassword,
                picture: picture || '',
            });
        }

        const token = jwt.sign(
            { userMail: user.email, role: user.role },
            process.env.JWTSECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Google login successful',
            data: {
                user: sanitizeUser(user),
                token,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get User Profile (protected)
exports.getUserController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await users.findById(id).select('-password');

        if (!user) {
            return next(new AppError('User not found.', 404));
        }

        if (user.email !== req.payload) {
            return next(new AppError('Unauthorized to access this profile.', 401));
        }

        res.status(200).json({
            success: true,
            message: 'User profile fetched successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

// Update User Profile (protected)
exports.userEditController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existingUser = await users.findById(id);

        if (!existingUser) {
            if (req.file) deleteUploadedFile(req.file.filename);
            return next(new AppError('User not found.', 404));
        }

        if (existingUser.email !== req.payload) {
            if (req.file) deleteUploadedFile(req.file.filename);
            return next(new AppError('Unauthorized to update this profile.', 401));
        }

        const { username, password, bio, picture } = req.body || {};
        const updates = {};

        if (username !== undefined) updates.username = username;
        if (bio !== undefined) updates.bio = bio;
        if (password) {
            updates.password = await bcrypt.hash(password, 10);
        }

        const oldPicture = existingUser.picture;
        if (req.file) {
            updates.picture = `/uploads/${req.file.filename}`;
        } else if (picture !== undefined) {
            updates.picture = picture;
        }

        const updatedUser = await users.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        });

        if (req.file && oldPicture && oldPicture.startsWith('/uploads/')) {
            deleteUploadedFile(oldPicture);
        }

        res.status(200).json({
            success: true,
            message: 'User profile updated successfully',
            data: sanitizeUser(updatedUser),
        });
    } catch (error) {
        if (req.file) deleteUploadedFile(req.file.filename);
        next(error);
    }
};

// Delete User Profile (protected)
exports.deleteUserController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existingUser = await users.findById(id);

        if (!existingUser) {
            return next(new AppError('User not found.', 404));
        }

        if (existingUser.email !== req.payload) {
            return next(new AppError('Unauthorized to delete this profile.', 401));
        }

        await users.findByIdAndDelete(id);

        if (existingUser.picture && existingUser.picture.startsWith('/uploads/')) {
            deleteUploadedFile(existingUser.picture);
        }

        res.status(200).json({
            success: true,
            message: 'User profile deleted successfully',
            data: sanitizeUser(existingUser),
        });
    } catch (error) {
        next(error);
    }
};
