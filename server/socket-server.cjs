const http = require("http");
const { Server } = require("socket.io");

const PORT = process.env.SOCKET_PORT ? Number(process.env.SOCKET_PORT) : 4000;

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// simple in-memory store for latest content per room
const roomContent = new Map();

io.on("connection", (socket) => {
  console.log("client connected", socket.id);

  socket.on("join", ({ room }) => {
    socket.join(room);
    console.log(socket.id, "joined", room);
  });

  socket.on("request_content", ({ room }) => {
    const value = roomContent.get(room);
    if (value !== undefined) {
      socket.emit("full_content", { value });
    }
  });

  socket.on("patch", (data) => {
    const { room, value } = data;
    // update stored content
    try {
      roomContent.set(room, value);
    } catch (e) {
      // ignore
    }
    socket.to(room).emit("patch", { value });
  });

  socket.on("disconnect", () => {
    console.log("client disconnected", socket.id);
  });
});

// Attempt to listen, and if port is in use try subsequent ports up to a limit
function tryListen(startPort, attempts = 10) {
  let port = startPort;
  const tryOnce = () => {
    server.listen(port, () => {
      console.log(`Socket server listening on ${port}`);
    });
  };

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} in use, trying next port`);
      port += 1;
      attempts -= 1;
      if (attempts <= 0) {
        console.error('No available ports found for socket server. Exiting.');
        process.exit(1);
      }
      // remove the error listener temporarily to avoid duplicate handling
      server.removeAllListeners('error');
      // try next port after a tiny delay
      setTimeout(() => {
        tryListen(port, attempts);
      }, 200);
    } else {
      console.error('Socket server error', err);
      process.exit(1);
    }
  });

  tryOnce();
}

tryListen(PORT, 20);
