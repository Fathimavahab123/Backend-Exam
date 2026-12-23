const fs = require('fs');
const path = require('path');

const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');

/**
 * Safely deletes an uploaded file inside the uploads directory.
 * Accepts either a stored path like "/uploads/Image-123.png" or a filename.
 */
const deleteUploadedFile = (filePath) => {
    if (!filePath || typeof filePath !== 'string') return;

    const filename = path.basename(filePath);
    const fullPath = path.resolve(UPLOADS_DIR, filename);

    // Ensure the resolved path stays inside UPLOADS_DIR
    if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) return;

    fs.unlink(fullPath, (err) => {
        if (err && err.code !== 'ENOENT') {
            console.error(`Failed to delete file ${fullPath}:`, err.message);
        }
    });
};

module.exports = {
    UPLOADS_DIR,
    deleteUploadedFile,
};
