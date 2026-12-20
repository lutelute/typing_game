import { describe, expect, it } from 'vitest';
import {
  buildOutgoingPointsPayload,
  buildReturnUrlWithPoints,
  markAccountPointsSynced,
  parseIncomingLinkFromSearch,
} from './accountBridge';
import { createNewAccount, recordSessionToAccount } from './storage';

describe('accountBridge', () => {
  it('parses otetsudai and tsuri-sugoroku URL parameters', () => {
    const p1 = parseIncomingLinkFromSearch(
      '?provider=otetsudai&userId=kid01&name=%E3%81%9F%E3%82%8D%E3%81%86&returnUrl=https%3A%2F%2Fexample.com%2Fhome'
    );
    expect(p1).toEqual({
      provider: 'otetsudai',
      externalUserId: 'kid01',
      name: 'たろう',
      avatar: undefined,
      returnUrl: 'https://example.com/home',
    });

    const p2 = parseIncomingLinkFromSearch('?source=tsuri-sugoroku&uid=fisher99');
    expect(p2?.provider).toBe('tsuri-sugoroku');
    expect(p2?.externalUserId).toBe('fisher99');

    expect(parseIncomingLinkFromSearch('?foo=bar')).toBeNull();
  });

  it('builds outgoing points payload and marks points synced cleanly', () => {
    const acc = createNewAccount({
      name: 'はな',
      externalLink: {
        provider: 'tsuri-sugoroku',
        externalUserId: 'hana-tsuri',
        endpointUrl: 'https://tsuri.example.com/callback',
      },
    });

    const { updatedAccount } = recordSessionToAccount(acc, {
      stageId: 'lv1-home',
      stageTitle: 'ゆびの おうち',
      levelNumber: 1,
      playMode: 'practice',
      totalQuestions: 10,
      correctKeys: 15,
      missKeys: 0,
      maxCombo: 15,
      elapsedSec: 20,
      accuracy: 100,
      keysPerMinute: 45,
      score: 1000,
      stars: 3,
      earnedPoints: 11,
      isNewBest: true,
      playedAt: '2026-12-20T01:00:00.000Z',
    });

    const payload = buildOutgoingPointsPayload(updatedAccount);
    expect(payload.provider).toBe('tsuri-sugoroku');
    expect(payload.externalUserId).toBe('hana-tsuri');
    expect(payload.pointsToAdd).toBe(11);
    expect(payload.entries).toHaveLength(1);

    const returnUrl = buildReturnUrlWithPoints(updatedAccount);
    expect(returnUrl).toContain('points=11');
    expect(returnUrl).toContain('userId=hana-tsuri');

    const synced = markAccountPointsSynced(updatedAccount);
    expect(synced.pendingSyncPoints).toBe(0);
    expect(synced.pointHistory[0].synced).toBe(true);
    expect(synced.externalLink.lastSyncedAt).toBeDefined();
  });
});
