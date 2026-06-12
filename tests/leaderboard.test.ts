import { recordAction, getLeaderboard, closeEvent } from '../src/services/leaderboardService';
import { EventModel } from '../src/models';

describe('Leaderboard Service', () => {
  let eventId: string;

  beforeEach(async () => {
    const event = await EventModel.create({
      name: 'Test Event',
      minScoreToQualify: 10,
      playersPerBoard: 20,
    });
    eventId = event._id.toString();
  });

  test('player accumulates points below threshold', async () => {
    const result = await recordAction(eventId, 'player1', 5);
    expect(result.status).toBe('accumulating');
  });

  test('player qualifies after reaching threshold', async () => {
    await recordAction(eventId, 'player1', 5);
    const result = await recordAction(eventId, 'player1', 5);
    expect(result.status).toBe('qualified');
    expect(result.boardNumber).toBe(1);
  });

  test('already qualified player updates score', async () => {
    await recordAction(eventId, 'player1', 15);
    const result = await recordAction(eventId, 'player1', 5);
    expect(result.status).toBe('already_qualified');
  });

  test('21st player creates board 2', async () => {
    for (let i = 1; i <= 21; i++) {
      await recordAction(eventId, `player${i}`, 15);
    }
    const result = await recordAction(eventId, 'player22', 15);
    expect(result.boardNumber).toBe(2);
  });

  test('leaderboard ranks by score', async () => {
    await recordAction(eventId, 'alice', 10);
    await recordAction(eventId, 'bob', 30);
    await recordAction(eventId, 'charlie', 20);

    const board = await getLeaderboard(eventId, 1);
    expect(board.players[0].playerId).toBe('bob');
    expect(board.players[0].rank).toBe(1);
    expect(board.players[1].playerId).toBe('charlie');
    expect(board.players[2].playerId).toBe('alice');
  });

  test('close event assigns rewards', async () => {
    await recordAction(eventId, 'alice', 30);
    await recordAction(eventId, 'bob', 20);
    await recordAction(eventId, 'charlie', 10);

    await closeEvent(eventId);
    const board = await getLeaderboard(eventId, 1);

    expect(board.players[0].rewardTier).toBe('gold');
    expect(board.players[1].rewardTier).toBe('silver');
    expect(board.players[2].rewardTier).toBe('bronze');
  });
});
