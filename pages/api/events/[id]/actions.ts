// required imports

import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/src/lib/mongodb';
import { recordAction } from '@/src/services/leaderboardService';

const RecordPlayerAction = async (req: NextApiRequest, res: NextApiResponse) => {
  await connectDB();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id: eventId } = req.query;
  const { playerId, points } = req.body;

  // lets call the recordAction function from the leaderboardService 
  try {
    const result = await recordAction(eventId as string, playerId, points);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to record action' });
  }
}

export default RecordPlayerAction;