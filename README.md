Event Leaderboard System

A leaderboard system where players earn points, qualify for leaderboards after reaching a minimum score, and compete within fixed-size boards ranked by score.

Features
Event creation and management
Player score tracking
Automatic leaderboard qualification
Score-based rankings within leaderboards
Event closure with final rankings and reward assignment
Simple web interface for testing and management
Tech Stack
Next.js
TypeScript
MongoDB
Mongoose
Tailwind CSS
Live Demo

https://event-leaderboard-system.vercel.app/

Repository

https://github.com/samy3322/event-leaderboard-system

Local Setup

Clone the repository:

git clone https://github.com/samy3322/event-leaderboard-system.git
cd event-leaderboard-system

Install dependencies:

npm install

Create a .env.local file:

MONGODB_URI=<your_mongodb_connection_string>

Run the development server:

npm run dev

Open:

http://localhost:3000
API Endpoints
POST /api/events
GET /api/events
GET /api/events/:id
POST /api/events/:id/actions
GET /api/events/:id/leaderboards/:boardNumber
POST /api/events/:id/close
GET /api/health
Notes
Players qualify for leaderboards once they reach the configured score threshold.
Leaderboards are filled sequentially based on qualification order.
Rankings are determined by score within each leaderboard.
Reward tiers are assigned when an event is closed.
License

Created for assessment purposes.