import { Router } from "express";
import {
    sendMessage,
    getConversations,
    getMessages,
    markMessagesAsRead,
} from "../controllers/message.controller.js";

const messageRouter = Router();

messageRouter.post("/send", sendMessage);
messageRouter.get("/conversations", getConversations);
messageRouter.get("/messages/:otherUserId", getMessages);
messageRouter.put("/read/:otherUserId", markMessagesAsRead);

export default messageRouter;
