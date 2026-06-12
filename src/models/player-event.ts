/* Required Imports */

import mongoose from "mongoose";

/* Type Imports */

import { ObjectId } from "mongodb";

const { Schema } = mongoose;

/* PlayerEvent Interface */

interface PlayerEventInterface {
  eventId: ObjectId;
  playerId: string;
  totalScore: number;
  qualifiedAt: Date | null;
  leaderboardId: ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

/* PlayerEvent Schema */

const PlayerEventSchema = new Schema<PlayerEventInterface>(
  {
    eventId: { type: ObjectId, ref: "Event", required: true },
    playerId: { type: String, required: true },
    totalScore: { type: Number, default: 0 },
    qualifiedAt: { type: Date, default: null },
    leaderboardId: { type: ObjectId, ref: "Leaderboard", default: null },
  },
  { timestamps: true }
);

/* Compound Index */

PlayerEventSchema.index({ eventId: 1, playerId: 1 }, { unique: true });

/* PlayerEvent Model */

const PlayerEventModel: mongoose.Model<PlayerEventInterface> = mongoose.models.PlayerEvent
  ? mongoose.models.PlayerEvent
  : mongoose.model<PlayerEventInterface>("PlayerEvent", PlayerEventSchema);

export { PlayerEventModel, type PlayerEventInterface };