import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../../../../src/lib/mongodb';
import { EventModel } from '../../../../src/models';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  await connectDB();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;

  try {
    const event = await EventModel.findById(id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

export default handler;