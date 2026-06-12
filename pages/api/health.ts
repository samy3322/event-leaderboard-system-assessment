import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../../src/lib/mongodb';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  await connectDB();
  res.status(200).json({ status: 'connected to mongodb' });
}

export default handler;