import { io } from "socket.io-client";

const user = JSON.parse(localStorage.getItem("user"));

const token = localStorage.getItem("token");
const socket = io("http://localhost:8080", {
  auth: {
    token,
    userId: user?._id,
  },
});

export default socket;