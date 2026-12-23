// Load environment variables from .env
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const routes = require('./routes/allRoutes');
const profileRoutes = require('./routes/profileRoutes');
const { notFoundMiddleware, errorMiddleware } = require('./middlewares/errorMiddleware');
require('./config/db');

// Create Express server
const server = express();

// Enable CORS
server.use(cors());

// Parse JSON and URL-encoded bodies
server.use(express.json());
server.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
server.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health / root route
server.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server started and waiting for client requests',
        data: null,
    });
});

// Mount routes
server.use('/api/profiles', profileRoutes);
server.use(routes);

// 404 handler for unknown routes
server.use(notFoundMiddleware);

// Centralized error handling middleware
server.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
