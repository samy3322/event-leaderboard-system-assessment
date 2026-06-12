import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const getTestUri = () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-leaderboard';
  const [base, ...queryParts] = uri.split('?');
  const query = queryParts.length > 0 ? '?' + queryParts.join('?') : '';
  const newBase = base.replace(/\/[^/]+$/, '/event-leaderboard-test');
  return newBase + query;
};

beforeAll(async () => {
  const uri = getTestUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
