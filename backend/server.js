import "dotenv/config"
import app from "./src/app.js"
import connectToDB from "./src/config/db.js"
import {createServer} from "http"
import { initServer } from "./src/socket/server.socket.js"

const httpServer = createServer(app)

initServer(httpServer)

connectToDB()

httpServer.listen(3000, ()=> {
    console.log("Server is running on port 3000")
})