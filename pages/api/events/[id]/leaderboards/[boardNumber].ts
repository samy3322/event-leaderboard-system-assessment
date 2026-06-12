// required imports

import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/src/lib/mongodb';
import { getLeaderboard } from '@/src/services/leaderboardService';

const GetLeaderboard = async (req: NextApiRequest, res: NextApiResponse) => {
  await connectDB();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id: eventId, boardNumber } = req.query;

  //lets call the getLeaderboard function from leaderboardService file

  try {
    const result = await getLeaderboard(eventId as string, parseInt(boardNumber as string));
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
}

export default GetLeaderboard;