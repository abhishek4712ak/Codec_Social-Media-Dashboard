import { Router } from "express";
import { registerUser, loginUser, logoutUser } from "../controllers/auth.controller.js";

const authRouter = Router();

// Register route
authRouter.post("/register", registerUser);

// Login route
authRouter.post("/login", loginUser);

// Logout route
authRouter.post("/logout", logoutUser);

export default authRouter;