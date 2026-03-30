import productModel from "../models/product.model.js";
import gameSessionModel from "../models/gameSession.model.js";
import messageModel from "../models/message.model.js";
import { generateAIResponse } from "../services/ai.service.js";

function extractOffer(message) {
  const number = message.match(/\d+/);
  return number ? parseInt(number[0]) : null;
}

export const startGame = async (req, res) => {
  try {
    const { productId } = req.body;

    const userId = req.user.id;

    const product = await productModel.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
        success: false,
        err: "Product not found",
      });
    }

    const session = await gameSessionModel.create({
      user: userId,
      product: product._id,

      currentPrice: product.basePrice,
      minPrice: product.minPrice,
      targetPrice: product.targetPrice,
      sellerPersonality: "friendly",
    });

    const firstMessage = await messageModel.create({
      sessionId: session._id,
      sender: "ai",
      text: `This product costs ₹${product.basePrice}`,
      offerPrice: product.basePrice,
    });

    res.status(201).json({
      message: "Game started",
      session,
      messages: [firstMessage],
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    const session = await gameSessionModel.findById(sessionId);

    if (!session || session.status !== "ongoing") {
      return res.status(400).json({
        message: "Invalid or finished session",
      });
    }

    const userOffer = extractOffer(message);

    if (!userOffer) {
      return res.status(400).json({
        message: "Please include a price in your message",
      });
    }

    const userMsg = await messageModel.create({
      sessionId,
      sender: "user",
      text: message,
      offerPrice: userOffer,
    });

    if (session.currentRound > session.maxRounds) {
      return res.status(400).json({
        message: "Game already finished",
      });
    }

    const isLastRound = session.currentRound === session.maxRounds;

    let aiResponse;

    if (isLastRound) {
      if (userOffer && userOffer >= session.minPrice) {
        aiResponse = {
          text: `Alright, final offer accepted at ₹${userOffer}`,
          price: userOffer,
          deal: true,
        };
      } else {
        aiResponse = {
          text: `Sorry, I can't go that low. This was my final offer.`,
          price: session.currentPrice,
          deal: false,
          endGame: true,
        };
      }
    } else {
      aiResponse = await generateAIResponse({
        userMessage: message,
        session,
      });
    }

    if (!aiResponse.price) {
      aiResponse.price = session.currentPrice - 20;
    }

    aiResponse.price = Math.max(session.minPrice, aiResponse.price);

    session.currentPrice = aiResponse.price;
    session.currentRound += 1;

    if (aiResponse.deal) {
      session.status = "won";
      session.finalPrice = aiResponse.price;
      session.score = Math.max(0, session.targetPrice - aiResponse.price);
      session.endedAt = new Date();
    }

    if (aiResponse.endGame) {
      session.status = "lost";
      session.finalPrice = session.currentPrice;

      session.score = Math.max(
        0,
        session.basePrice ? session.basePrice - session.finalPrice : 0,
      );

      session.endedAt = new Date();
    }

    await session.save();

    const aiMsg = await messageModel.create({
      sessionId,
      sender: "ai",
      text: aiResponse.text,
      offerPrice: aiResponse.price,
    });

    res.json({
      message: "Message processed",
      userMessage: userMsg,
      aiMessage: aiMsg,
      session,
      isLastRound,
      roundsLeft: session.maxRounds - session.currentRound
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const endGame = async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await gameSessionModel
      .findById(sessionId)
      .populate("product");

    if (!session) {
      return res.status(404).json({
        message: "Session not found",
        success: false,
        err: "Session not found",
      });
    }

    if (session.status !== "ongoing") {
      return res.json({
        message: "Game already ended",
        session,
      });
    }

    if (session.currentRound >= session.maxRounds) {
      session.status = "lost";
    }

    session.status = "lost";
    session.finalPrice = session.currentPrice;

    const basePrice = session.product.basePrice;
    session.score = Math.max(0, basePrice - session.finalPrice);

    session.endedAt = new Date();

    await session.save();

    res.json({
      message: "Game ended",
      result: {
        status: session.status,
        finalPrice: session.finalPrice,
        score: session.score,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await gameSessionModel
      .find({
        status: "won",
      })
      .sort({ finalPrice: 1 })
      .limit(10)
      .populate("user", "username");

    res.status(200).json({
      leaderboard,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
