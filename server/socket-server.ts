import http from "http";
import { Server } from "socket.io";

const PORT = process.env.SOCKET_PORT ? Number(process.env.SOCKET_PORT) : 4000;

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("client connected", socket.id);

  socket.on("join", ({ room }) => {
    socket.join(room);
    console.log(socket.id, "joined", room);
  });

  socket.on("patch", (data) => {
    const { room, value } = data;
    socket.to(room).emit("patch", { value });
  });

  socket.on("disconnect", () => {
    console.log("client disconnected", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Socket server listening on ${PORT}`);
});
