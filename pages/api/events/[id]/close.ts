// required imports

import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/src/lib/mongodb';
import { closeEvent } from '@/src/services/leaderboardService';

const CloseEvent = async (req: NextApiRequest, res: NextApiResponse) => {
  await connectDB();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id: eventId } = req.query;

  // lets call the close event function from leaderboardservice

  try {
    const result = await closeEvent(eventId as string);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to close event' });
  }
}

export default CloseEvent;