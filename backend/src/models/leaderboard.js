import mongoose from "mongoose";

const leaderboardSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    product: String,
    finalPrice: Number,
    score: Number,
  },
  { timestamps: true },
);

const leaderboardModel = mongoose.model("Leaderboard", leaderboardSchema);

export default leaderboardModel;
