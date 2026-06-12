# Event Leaderboard System

A leaderboard system where players earn points, qualify for leaderboards after reaching a minimum score, and compete within fixed-size boards ranked by score.

## Features

- **Event creation and management**
- **Player score tracking**
- **Automatic leaderboard qualification**
- **Score-based rankings within leaderboards**
- **Event closure with final rankings and reward assignment**
- **Simple web interface for testing and management**

## Tech Stack

- [Next.js](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## Live Demo

[https://event-leaderboard-system-assessment.vercel.app](https://event-leaderboard-system-assessment.vercel.app)

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/samy3322/event-leaderboard-system-assessment.git
cd event-leaderboard-system-assessment
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root and add your MongoDB connection string:

```env
MONGODB_URI=<your_mongodb_connection_string>
```

### 4. Run the development server

```bash
npm run dev
```

### 5. Open the app

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/events` | Create a new event |
| `GET` | `/api/events` | List all events |
| `GET` | `/api/events/:id` | Get a single event by ID |
| `POST` | `/api/events/:id/actions` | Submit a player action (e.g., score update) |
| `GET` | `/api/events/:id/leaderboards/:boardNumber` | Get leaderboard by board number |
| `POST` | `/api/events/:id/close` | Close event and assign rewards |
| `GET` | `/api/health` | Health check |

## Notes

- Players qualify for leaderboards once they reach the configured score threshold.
- Leaderboards are filled sequentially based on qualification order.
- Rankings are determined by score within each leaderboard.
- Reward tiers are assigned when an event is closed.

## License

Created for assessment purposes.
