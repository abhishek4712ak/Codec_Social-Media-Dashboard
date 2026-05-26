import express from "express";

import {
    getNotifications,
    markNotificationsAsRead,
    markAllNotificationsAsRead,
} from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", getNotifications);

router.put("/:id/read", markNotificationsAsRead);

router.put("/read/all", markAllNotificationsAsRead);

export default router;