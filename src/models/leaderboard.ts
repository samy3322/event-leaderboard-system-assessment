/* Required Imports */

import mongoose from "mongoose";

/* Type Imports */

import { ObjectId } from "mongodb";

const { Schema } = mongoose;

/* LeaderboardPlayer Interface */

interface LeaderboardPlayerInterface {
  playerId: string;
  score: number;
  finalRank?: number;
  rewardTier?: string;
}

/* Leaderboard Interface */

interface LeaderboardInterface {
  eventId: ObjectId;
  boardNumber: number;
  players: LeaderboardPlayerInterface[];
  createdAt: Date;
  updatedAt: Date;
}

/* LeaderboardPlayer Schema */

const LeaderboardPlayerSchema = new Schema<LeaderboardPlayerInterface>(
  {
    playerId: { type: String, required: true },
    score: { type: Number, required: true },
    finalRank: { type: Number },
    rewardTier: { type: String },
  },
  { _id: false }
);

/* Leaderboard Schema */

const LeaderboardSchema = new Schema<LeaderboardInterface>(
  {
    eventId: { type: ObjectId, ref: "Event", required: true },
    boardNumber: { type: Number, required: true },
    players: [LeaderboardPlayerSchema],
  },
  { timestamps: true }
);

/* Compound Index */

LeaderboardSchema.index({ eventId: 1, boardNumber: 1 }, { unique: true });

/* Leaderboard Model */

const LeaderboardModel: mongoose.Model<LeaderboardInterface> = mongoose.models.Leaderboard
  ? mongoose.models.Leaderboard
  : mongoose.model<LeaderboardInterface>("Leaderboard", LeaderboardSchema);

export { LeaderboardModel, type LeaderboardInterface, type LeaderboardPlayerInterface };