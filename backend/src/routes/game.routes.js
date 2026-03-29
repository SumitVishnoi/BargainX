import {Router} from "express"
import { endGame, getLeaderboard, sendMessage, startGame } from "../controllers/game.controller.js"
import { identifyUser } from "../middlewares/auth.middleware.js"

const gameRouter = Router()

gameRouter.post("/start",identifyUser, startGame)

gameRouter.post("/message", sendMessage )

gameRouter.post("/end", endGame)

gameRouter.get("/leaderboard", getLeaderboard)


export default gameRouter