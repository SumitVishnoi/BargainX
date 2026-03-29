import mongoose, { mongo } from "mongoose";

const gameSessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },

    currentPrice: Number,
    finalPrice: Number,

    minPrice: Number,
    targetPrice: Number,

    maxRounds: {
        type: Number,
        default: 8
    },
    currentRound: {
        type: Number,
        default: 1
    },
    status: {
        type: String,
        enum: ["ongoing", "won", "lost"],
        default: "ongoing"
    },

    score: Number,

    sellerPersonality: {
        type: String,
        enum: ["friendly", "aggressive", "greedy"]
    },

    startedAt: {
        type: Date,
        default: Date.now()
    },

    endedAt: Date
}, {timestamps: true})

const gameSessionModel = mongoose.model("GameSession", gameSessionSchema)

export default gameSessionModel