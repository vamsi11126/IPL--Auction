import test from 'node:test';
import assert from 'node:assert/strict';
import { TOUR_MODES, getTourSteps } from '../src/lib/guidedTourSteps.js';

test('getTourSteps returns create-room steps and skips sign-in step when signed in', () => {
  const signedOutSteps = getTourSteps(TOUR_MODES.CREATE, { isSignedIn: false });
  const signedInSteps = getTourSteps(TOUR_MODES.CREATE, { isSignedIn: true });

  assert.equal(signedOutSteps.some((s) => s.id === 'roomhub-auth'), true);
  assert.equal(signedInSteps.some((s) => s.id === 'roomhub-auth'), false);
  assert.equal(signedOutSteps.length - signedInSteps.length, 1);
  assert.ok(signedInSteps.every((s) => s.route === '/rooms?tab=new'));
});

test('getTourSteps returns join-room steps covering code join and public lobbies', () => {
  const joinSteps = getTourSteps(TOUR_MODES.JOIN, { isSignedIn: true });

  assert.equal(joinSteps.length, 3);
  assert.equal(joinSteps[0].route, '/rooms?tab=join');
  assert.equal(joinSteps[2].route, '/rooms?tab=lobbies');
});

test('full tour covers landing overview, room creation, and joining a room in sequence', () => {
  const fullSteps = getTourSteps(TOUR_MODES.FULL, { isSignedIn: false });

  assert.equal(fullSteps[0].route, '/');
  assert.ok(fullSteps.some((s) => s.route === '/rooms?tab=new'));
  assert.ok(fullSteps.some((s) => s.route === '/rooms?tab=join'));
  assert.ok(fullSteps.some((s) => s.route === '/rooms?tab=lobbies'));
});
