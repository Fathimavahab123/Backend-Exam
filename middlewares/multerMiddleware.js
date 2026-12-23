const fs = require('fs');
const path = require('path');
const multer = require('multer');
const AppError = require('../utils/AppError');
const { UPLOADS_DIR } = require('../utils/fileHelper');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, UPLOADS_DIR);
    },
    filename: (req, file, callback) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const baseName = path
            .basename(file.originalname, ext)
            .replace(/[^a-zA-Z0-9_-]/g, '_');
        callback(null, `Image-${Date.now()}-${baseName}${ext}`);
    },
});

const fileFilter = (req, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isMimeValid = ALLOWED_MIME_TYPES.includes(file.mimetype);
    const isExtValid = ALLOWED_EXTENSIONS.includes(ext);

    if (isMimeValid && isExtValid) {
        callback(null, true);
    } else {
        callback(
            new AppError('Invalid file type. Only JPG and PNG images are allowed.', 400),
            false
        );
    }
};

const multerMiddleware = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB limit
    },
});

module.exports = multerMiddleware;
