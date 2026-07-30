export function setupSocket(io) {
  io.use((socket, next) => {
    socket.user = { _id: 'guest', username: 'Guest' };
    next();
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user.username}`);

    socket.on('join-project', (projectId) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('leave-project', (projectId) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.username}`);
    });
  });
}