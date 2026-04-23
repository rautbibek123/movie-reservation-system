const socketIO = require('socket.io');
const Seat = require('../models/Seat');

let io;

const initializeSocket = (server) => {
    io = socketIO(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log('✅ Client connected:', socket.id);

        // Join showtime room
        socket.on('join-showtime', (showtimeId) => {
            socket.join(`showtime-${showtimeId}`);
            console.log(`Client ${socket.id} joined showtime-${showtimeId}`);
        });

        // Leave showtime room
        socket.on('leave-showtime', (showtimeId) => {
            socket.leave(`showtime-${showtimeId}`);
            console.log(`Client ${socket.id} left showtime-${showtimeId}`);
        });

        socket.on('disconnect', () => {
            console.log('❌ Client disconnected:', socket.id);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};

// Emit seat update to all clients in showtime room
const emitSeatUpdate = (showtimeId, seats) => {
    if (io) {
        io.to(`showtime-${showtimeId}`).emit('seat-update', seats);
    }
};

module.exports = {
    initializeSocket,
    getIO,
    emitSeatUpdate
};
