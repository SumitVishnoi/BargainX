import { Router } from "express";
import { getMe, login, logout, register } from "../controllers/auth.controller.js";
import { identifyUser } from "../middlewares/auth.middleware.js";

const authRouter = Router()

authRouter.post("/register", register)

authRouter.post("/login", login)

authRouter.get("/logout", logout)

authRouter.get("/get-me", identifyUser, getMe)

export default authRouter