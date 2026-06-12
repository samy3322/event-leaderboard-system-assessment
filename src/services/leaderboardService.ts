// required imports

import mongoose from 'mongoose';
import { EventModel, PlayerEventModel, LeaderboardModel } from '../models';


// recording action each time a player perofroms an action. lets call this function in the api where we will pass eventid,playerid and points a s the parameter. 
// we are expecting the function to return status if less than 10 accumilating, leadeboardid and boardnumber
export const recordAction = async (
  eventId: string,
  playerId: string,
  points: number
): Promise<{
  status: 'accumulating' | 'qualified' | 'already_qualified';
  leaderboardId?: string;
  boardNumber?: number;
}> => {

  // lets get the session 

  const session = await mongoose.startSession();

  try {

      // lets use withTransaction here as we have to update 4 things 
      // add points or increment points
      // increment leaderboard model counter 
      // add or update the leaderboard
      // mark qualified 
      // if any one fails let not save anything in db to have proper consitent data updation

      const result = await session.withTransaction(async () => {
        
        //lets find the player from the playerevent mmodel and update the score if already present 
        // let's use upsert:true to create if there are no documents created. instead of writing a if cond let use upsert that matches the eventid and playerid

        const playerEvent = await PlayerEventModel.findOneAndUpdate(
        { eventId, playerId },
        // using $increment if already existing will auto add to the previous value
        { $inc: { totalScore: points } },
        // upsert for creating new doc if no document found with player id and evenid 
        { upsert: true, returnDocument: 'after', session }
      );
      
      // if player already exists 
      
      if (playerEvent.leaderboardId) {
       await LeaderboardModel.findOneAndUpdate(
          { _id: playerEvent.leaderboardId, 'players.playerId': playerId },
          { $set: { 'players.$.score': playerEvent.totalScore } },
          { session }
        );
        // returning to frontend to know already_qualified if qualified 
        return { status: 'already_qualified' as const };
      }

      // lets check if player has min score to qualify and be added in the leaderboard
      const event = await EventModel.findById(eventId).session(session);
      
      if (!event) throw new Error('Event not found');

      // if player score doesnt meet criteria of event.minScoreToQualify that is 20 we return early saying accumilating
      if (playerEvent.totalScore < event.minScoreToQualify) {
        return { status: 'accumulating' as const };
      }

      // if the player qualifies the min score
      // lets update the event model with the qualified count every time a player is qualified to that particular event 

      const updatedEvent = await EventModel.findOneAndUpdate(
        { _id: eventId },
        { $inc: { qualifiedCount: 1 } },
        { returnDocument: 'after', session }
      );

      // Calculate board number using 0-based index conversion
      // qualifiedCount is 1-based (1, 2, 3...), but board calculation needs 0-based (0, 1, 2...)
      // Example: players 1-20 → board 1, players 21-40 → board 2
      // -1 converts to 0-based, /playersPerBoard finds the bucket, +1 converts back to 1-based board number

      const boardNumber = Math.floor((updatedEvent!.qualifiedCount - 1) / event.playersPerBoard) + 1;
      // eg : ((20 - 1) / 20) + 1, 19 /20 + 1 , Math.floor(0.95) converts to 0 + 1 assigned to board 1 
 
      // lets update the leaderboard or create a new one if needed 
      //lets use upsert if eventid and boardnumber matches we update the same document else we create a new document
      // the boardNumber calculates which boardnumber to assign. 

      const leaderboard = await LeaderboardModel.findOneAndUpdate(
        { eventId, boardNumber },
        {
          $push: {
            players: { playerId, score: playerEvent.totalScore }
          }
        },
        { upsert: true, returnDocument: 'after', session }
      );

      // lets update leaderboard._id when player gets qualified 

      await PlayerEventModel.findOneAndUpdate(
        { eventId, playerId },
        {
          qualifiedAt: new Date(),
          leaderboardId: leaderboard._id
        },
        { session }
      );

      return {
        status: 'qualified' as const,
        leaderboardId: leaderboard._id.toString(),
        boardNumber
      };
    });

    return result;
  } finally {
    await session.endSession();
  }
};



// lets get the leaderbaoard using the eventid and board number, 
// filter eventid and boardnumber 

export const getLeaderboard = async (eventId: string, boardNumber: number) => {
  const leaderboard = await LeaderboardModel.findOne({ eventId, boardNumber }).lean();
  if (!leaderboard) throw new Error('Leaderboard not found');

  // before returning lets also sort the players if any player has their scores updated. 
  // return evntid, board number and sorted player list
  // index starts from 0 so lets add 1. as ranking starts from 1 

  const sortedPlayers = leaderboard.players
    .sort((a, b) => b.score - a.score)
    .map((p, index) => ({
      playerId: p.playerId,
      score: p.score,
      rank: index + 1,
      finalRank: p.finalRank,
      rewardTier: index === 0 ? "gold" : index === 1 ? "silver" : index === 2 ? "bronze" : "participation"
    }));

  return {
    eventId: leaderboard.eventId,
    boardNumber: leaderboard.boardNumber,
    players: sortedPlayers
  };
};

// lets flag the event status to closed to stop the event. we could also use a cron job for a timed event closure

export const closeEvent = async (eventId: string) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {

      // lets update the status for the event id passed as props from the api 
      
      await EventModel.findByIdAndUpdate(eventId, { status: 'closed' }, { session });

      
      const leaderboards = await LeaderboardModel.find({ eventId }).session(session);

      // before closing the event lets sort the players and then close the event 
      for (const board of leaderboards) {
        const sorted = [...board.players].sort((a, b) => b.score - a.score);

        for (let i = 0; i < sorted.length; i++) {
          sorted[i].finalRank = i + 1;

          if (i === 0) sorted[i].rewardTier = 'gold';
          else if (i === 1) sorted[i].rewardTier = 'silver';
          else if (i === 2) sorted[i].rewardTier = 'bronze';
          else sorted[i].rewardTier = 'participation';
        }

        board.players = sorted;
        await board.save({ session });
      }
    });
  } finally {
    await session.endSession();
  }

  return { status: 'closed' };
};