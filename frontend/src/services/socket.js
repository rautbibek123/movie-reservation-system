import { io } from 'socket.io-client';

let socket = null;

export const initializeSocket = () => {
    if (!socket) {
        socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
            transports: ['websocket', 'polling'],
        });

        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket.id);
        });

        socket.on('disconnect', () => {
            console.log('❌ Socket disconnected');
        });

        socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });
    }

    return socket;
};

export const getSocket = () => {
    if (!socket) {
        return initializeSocket();
    }
    return socket;
};

export const joinShowtimeRoom = (showtimeId) => {
    const socket = getSocket();
    socket.emit('join-showtime', showtimeId);
};

export const leaveShowtimeRoom = (showtimeId) => {
    const socket = getSocket();
    socket.emit('leave-showtime', showtimeId);
};

export const onSeatUpdate = (callback) => {
    const socket = getSocket();
    socket.on('seat-update', callback);
};

export const offSeatUpdate = () => {
    const socket = getSocket();
    socket.off('seat-update');
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
