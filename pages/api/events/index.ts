import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from "@/src/lib/mongodb";
import { EventModel } from '@/src/models';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  await connectDB();

  if (req.method === 'POST') {
    const { name, minScoreToQualify, playersPerBoard } = req.body;
    try {
      const event = await EventModel.create({
        name,
        minScoreToQualify: minScoreToQualify || 10,
        playersPerBoard: playersPerBoard || 20,
      });
      return res.status(201).json(event);
    } catch (error) {
      return res.status(500).json({ error: 'Failed to create event' });
    }
  }

  if (req.method === 'GET') {
    try {
      const events = await EventModel.find().sort({ createdAt: -1 });
      return res.status(200).json(events);
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch events' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;