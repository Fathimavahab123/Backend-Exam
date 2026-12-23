const Profile = require('../models/profileModel');
const AppError = require('../utils/AppError');
const { deleteUploadedFile } = require('../utils/fileHelper');

// Create Profile (POST /api/profiles)
exports.createProfile = async (req, res, next) => {
    try {
        const { name, email, phone, bio } = req.body || {};

        if (!name || !email) {
            if (req.file) deleteUploadedFile(req.file.filename);
            return next(new AppError('Name and email are required.', 400));
        }

        const existingProfile = await Profile.findOne({ email: email.trim().toLowerCase() });
        if (existingProfile) {
            if (req.file) deleteUploadedFile(req.file.filename);
            return next(new AppError('A profile with this email already exists.', 400));
        }

        const profileImage = req.file ? `/uploads/${req.file.filename}` : '';

        const newProfile = await Profile.create({
            name,
            email,
            phone: phone || '',
            bio: bio || '',
            profileImage,
        });

        res.status(201).json({
            success: true,
            message: 'User profile created successfully',
            data: newProfile,
        });
    } catch (error) {
        if (req.file) deleteUploadedFile(req.file.filename);
        next(error);
    }
};

// Get All Profiles (GET /api/profiles)
exports.getAllProfiles = async (req, res, next) => {
    try {
        const profiles = await Profile.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: 'Profiles fetched successfully',
            data: profiles,
        });
    } catch (error) {
        next(error);
    }
};

// Get Single Profile (GET /api/profiles/:id)
exports.getProfileById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const profile = await Profile.findById(id);

        if (!profile) {
            return next(new AppError('Profile not found.', 404));
        }

        res.status(200).json({
            success: true,
            message: 'Profile fetched successfully',
            data: profile,
        });
    } catch (error) {
        next(error);
    }
};

// Update Profile (PUT /api/profiles/:id)
exports.updateProfile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existingProfile = await Profile.findById(id);

        if (!existingProfile) {
            if (req.file) deleteUploadedFile(req.file.filename);
            return next(new AppError('Profile not found.', 404));
        }

        const { name, email, phone, bio } = req.body || {};
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (email !== undefined) {
            const normalizedEmail = email.trim().toLowerCase();
            if (normalizedEmail !== existingProfile.email) {
                const emailTaken = await Profile.findOne({
                    email: normalizedEmail,
                    _id: { $ne: id },
                });
                if (emailTaken) {
                    if (req.file) deleteUploadedFile(req.file.filename);
                    return next(new AppError('Email is already in use by another profile.', 400));
                }
            }
            updates.email = normalizedEmail;
        }
        if (phone !== undefined) updates.phone = phone;
        if (bio !== undefined) updates.bio = bio;

        const oldImage = existingProfile.profileImage;
        if (req.file) {
            updates.profileImage = `/uploads/${req.file.filename}`;
        }

        const updatedProfile = await Profile.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        });

        // Remove old uploaded image after successful replacement
        if (req.file && oldImage) {
            deleteUploadedFile(oldImage);
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedProfile,
        });
    } catch (error) {
        if (req.file) deleteUploadedFile(req.file.filename);
        next(error);
    }
};

// Delete Profile (DELETE /api/profiles/:id)
exports.deleteProfile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedProfile = await Profile.findByIdAndDelete(id);

        if (!deletedProfile) {
            return next(new AppError('Profile not found.', 404));
        }

        if (deletedProfile.profileImage) {
            deleteUploadedFile(deletedProfile.profileImage);
        }

        res.status(200).json({
            success: true,
            message: 'Profile deleted successfully',
            data: deletedProfile,
        });
    } catch (error) {
        next(error);
    }
};
