import {Router} from "express"
import { createProduct } from "../controllers/product.controller.js"


const productRouter = Router()

productRouter.post("/create", createProduct)


export default productRouter