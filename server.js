import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // For dev
  }
});

const rooms = new Map(); // roomId -> { password, players: { socketId: color } }

app.use(express.static(path.join(__dirname, 'client/dist')));

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('createRoom', ({ roomId, password }) => {
    if (rooms.has(roomId)) {
      socket.emit('error', 'Room already exists');
      return;
    }
    const color = 'w';
    const players = {};
    players[socket.id] = color;
    rooms.set(roomId, { password, players });

    socket.join(roomId);
    console.log(`Room created: ${roomId} by user ${socket.id}`);
    socket.emit('roomCreated', roomId);
    socket.emit('joinedRoom', { roomId, color });
  });

  socket.on('joinRoom', ({ roomId, password }) => {
    const room = rooms.get(roomId);
    if (!room) {
      socket.emit('error', 'Room not found');
      return;
    }
    if (room.password !== password) {
      socket.emit('error', 'Incorrect password');
      return;
    }

    const playersInRoom = Object.keys(room.players).length;
    if (playersInRoom >= 2) {
      socket.emit('error', 'Room is full');
      return;
    }

    const color = playersInRoom === 0 ? 'w' : 'b';
    room.players[socket.id] = color;

    socket.join(roomId);
    socket.emit('joinedRoom', { roomId, color });

    if (Object.keys(room.players).length === 2) {
      io.to(roomId).emit('gameStart');
    }
    console.log(`User ${socket.id} joined room: ${roomId} as ${color}`);
  });

  socket.on('move', ({ roomId, move }) => {
    socket.to(roomId).emit('move', move);
  });

  socket.on('reset', ({ roomId }) => {
    socket.to(roomId).emit('reset');
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    for (const [roomId, room] of rooms.entries()) {
      if (room.players[socket.id]) {
        delete room.players[socket.id];
        io.to(roomId).emit('playerDisconnected');
        if (Object.keys(room.players).length === 0) {
          rooms.delete(roomId);
        }
        break;
      }
    }
  });
});

// For any other route, serve the React app
app.get(/(.*)/, (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
