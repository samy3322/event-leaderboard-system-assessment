/* Required Imports */

import mongoose from "mongoose";

/* Type Imports */

const { Schema } = mongoose;

/* Event Interface */

interface EventInterface {
  name: string;
  status: "upcoming" | "active" | "closed";
  minScoreToQualify: number;
  playersPerBoard: number;
  qualifiedCount: number; 
  startTime: Date;
  endTime: Date;
  createdAt: Date;
  updatedAt: Date;
}

/* Event Schema */

const EventSchema = new Schema<EventInterface>(
  {
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ["upcoming", "active", "closed"],
      default: "active",
    },
    minScoreToQualify: { type: Number, required: true, default: 10 },
    playersPerBoard: { type: Number, required: true, default: 20 },
    qualifiedCount: { type: Number, default: 0 },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
  },
  { timestamps: true }
);

/* Event Model */

const EventModel: mongoose.Model<EventInterface> = mongoose.models.Event
  ? mongoose.models.Event
  : mongoose.model<EventInterface>("Event", EventSchema);

export { EventModel, type EventInterface };