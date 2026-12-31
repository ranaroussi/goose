import { beforeAll, describe, expect, it } from 'vitest';
import type { SessionListItem } from '../acp/sessions';
import { groupSessionsByDate } from './dateUtils';

function sessionFixture(
  id: string,
  activityAt: string,
  overrides: Partial<SessionListItem> = {}
): SessionListItem {
  return {
    id,
    name: id,
    workingDir: '/tmp',
    updatedAt: activityAt,
    messageCount: 1,
    createdAt: activityAt,
    ...overrides,
  };
}

describe('groupSessionsByDate', () => {
  beforeAll(() => {
    process.env.TZ = 'Europe/London';
  });

  it('keeps separate groups for Europe/London dates across the spring DST transition', () => {
    // 2024-03-31 01:00 GMT → 02:00 BST. Local midnight on both dates shares UTC date 2024-03-31.
    const sessions = [
      sessionFixture('mar-31', '2024-03-31T12:00:00.000Z'),
      sessionFixture('apr-1', '2024-04-01T11:00:00.000Z'),
    ];

    const groups = groupSessionsByDate(sessions);

    expect(groups).toHaveLength(2);
    expect(groups.map((group) => group.date.getFullYear())).toEqual([2024, 2024]);
    expect(groups.map((group) => group.date.getMonth())).toEqual([3, 2]);
    expect(groups.map((group) => group.date.getDate())).toEqual([1, 31]);
    expect(groups[0].sessions.map((session) => session.id)).toEqual(['apr-1']);
    expect(groups[1].sessions.map((session) => session.id)).toEqual(['mar-31']);
  });
});
