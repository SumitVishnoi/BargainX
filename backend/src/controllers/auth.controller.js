import userModel from "../models/user.model.js"
import jwt from "jsonwebtoken"



export const register = async (req, res)=> {
    const {username, email, password, totalGames, bestScore} = req.body

    const isUserAlreadyExists = await userModel.findOne({
        $or: [ { email }, { username } ]
    })

    if (isUserAlreadyExists) {
        return res.status(400).json({
            message: "User with this email or username already exists",
            success: false,
            err: "User already exists"
        })
    }

    const user = await userModel.create({ 
        username, 
        email, 
        password, 
        totalGames, 
        bestScore 
    })

    const token = jwt.sign(
        {id: user._id},
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    )

    res.cookie("token", token)

    res.status(201).json({
        message: "User registered successfully",
        success: true,
        user: {
            username: user.username,
            email: user.email,
            totalGames: user.totalGames,
            bestScore: user.bestScore
        }
    })
}


export const login = async (req, res)=> {
    const {email, password} = req.body

    const user = await userModel.findOne({email})

    if(!user) {
        return res.status(404).json({
            message: "User not found",
            succes: false,
            err: "User not found"
        })
    }

    const isPasswordMatch = await user.comparePassword(password)

    if (!isPasswordMatch) {
        return res.status(400).json({
            message: "Invalid email or password",
            success: false,
            err: "Incorrect password"
        })
    }

    const token = jwt.sign(
        {id: user._id},
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    )

    res.cookie("token", token)

    res.status(200).json({
        message: "User loggedIn successfully",
        success: true,
        user: {
            username: user.username,
            email: user.email
        }
    })
}


export const logout = async (req, res)=> {
    res.clearCookie("token")

    res.status(200).json({
        message: "User loggedOut successfully",
        success: true
    })
}

export const getMe = async (req, res)=> {
    const userId = req.user.id

    const user = await userModel.findById(userId).select("-password")

    if(!user) {
        return res.status(404).json({
            message: "User not found",
            success: false,
            err: "User not found"
        })
    }

    res.status(200).json({
        message: "User fetched successfully",
        user
    })
}