export const TOUR_MODES = Object.freeze({
  FULL: 'full',
  CREATE: 'create',
  JOIN: 'join',
});

const LANDING_STEPS = [
  {
    id: 'landing-create-cta',
    mode: 'overview',
    badge: 'Getting Started',
    route: '/',
    target: '[data-tour="landing-create-cta"]',
    title: 'Host a New Auction Room',
    description:
      'Click Create Room to open the Room Hub where you pick your IPL franchise, choose Mega, Mini, or Sprint format, and invite friends or AI bots.',
    placement: 'bottom',
  },
  {
    id: 'landing-join-cta',
    mode: 'overview',
    badge: 'Getting Started',
    route: '/',
    target: '[data-tour="landing-join-cta"]',
    title: 'Join an Existing Room',
    description:
      'Already have a room code from a friend? Use Join Room to enter a private code or browse open public lobbies.',
    placement: 'bottom',
  },
  {
    id: 'landing-quick-join',
    mode: 'overview',
    badge: 'Fast Entry',
    route: '/',
    target: '[data-tour="landing-quick-join"]',
    title: 'Instant Quick-Join Bar',
    description:
      'Paste any 6-character cloud code (like 7K2M9P) or HOTSPOT-XXXX identifier directly on the home screen to jump straight into the lobby.',
    placement: 'bottom',
  },
];

const CREATE_ROOM_STEPS = [
  {
    id: 'roomhub-auth',
    mode: 'create',
    badge: 'Room Creation',
    route: '/rooms?tab=new',
    target: '[data-tour="roomhub-auth"]',
    title: 'Sign In or Continue as Guest',
    description:
      'Sign in with Google to save your auction history across devices, or click Guest and enter a manager name to start playing right away.',
    placement: 'bottom',
    requiresSignedOut: true,
  },
  {
    id: 'create-franchise',
    mode: 'create',
    badge: 'Room Creation • Step 1',
    route: '/rooms?tab=new',
    target: '[data-tour="create-franchise"]',
    title: 'Select Your Franchise',
    description:
      'Pick one of the 10 official IPL franchises (MI, CSK, RCB, KKR, etc.). Your chosen team starts with the mode purse and can be adjusted in the lobby.',
    placement: 'bottom',
  },
  {
    id: 'create-format',
    mode: 'create',
    badge: 'Room Creation • Step 2',
    route: '/rooms?tab=new',
    target: '[data-tour="create-format"]',
    title: 'Choose Auction Format',
    description:
      'Select Mega Auction (10 teams & up to 6 retentions), Mini Auction (squad releases), or Sprint 8 / Sprint 5 for fast-paced fresh-pool auctions.',
    placement: 'top',
  },
  {
    id: 'create-connection',
    mode: 'create',
    badge: 'Room Creation • Step 3',
    route: '/rooms?tab=new',
    target: '[data-tour="create-connection"]',
    title: 'Cloud Online vs. Hotspot Wi-Fi',
    description:
      'Use Cloud Online to play over the internet from anywhere, or switch to Hotspot Wi-Fi for zero-lag local multiplayer with no cloud quota usage.',
    placement: 'top',
  },
  {
    id: 'create-visibility',
    mode: 'create',
    badge: 'Room Creation • Step 4',
    route: '/rooms?tab=new',
    target: '[data-tour="create-visibility"]',
    title: 'Set Room Visibility',
    description:
      'Keep Public Lobby enabled so anyone can discover and join your room, or choose Private Invite to restrict entry to players with your room code.',
    placement: 'top',
  },
  {
    id: 'create-launch',
    mode: 'create',
    badge: 'Room Creation • Step 5',
    route: '/rooms?tab=new',
    target: '[data-tour="create-launch"]',
    title: 'Launch Your Auction Room',
    description:
      'Hit Launch Auction Room to generate your room code and enter the Lobby. From there you can copy the invite link, fill empty desks with AI bots, and start bidding.',
    placement: 'top',
  },
];

const JOIN_ROOM_STEPS = [
  {
    id: 'join-code-input',
    mode: 'join',
    badge: 'Joining a Room • Step 1',
    route: '/rooms?tab=join',
    target: '[data-tour="join-code-input"]',
    title: 'Enter the Host Room Code',
    description:
      'Type or paste the 6-character cloud code (e.g. 7K2M9P) or the HOTSPOT-XXXX identifier shared by your room host.',
    placement: 'bottom',
  },
  {
    id: 'join-submit-btn',
    mode: 'join',
    badge: 'Joining a Room • Step 2',
    route: '/rooms?tab=join',
    target: '[data-tour="join-submit-btn"]',
    title: 'Enter the Auction Lobby',
    description:
      'Click Enter Auction Room to connect. Once inside the lobby, claim any open franchise and review your retentions before the host starts the hammer.',
    placement: 'top',
  },
  {
    id: 'public-lobbies-panel',
    mode: 'join',
    badge: 'Joining a Room • Step 3',
    route: '/rooms?tab=lobbies',
    target: '[data-tour="public-lobbies-panel"]',
    title: 'Or Browse Open Public Lobbies',
    description:
      'No private code? Switch to the Public tab to search live rooms by host or code, check active player counts, and join an open lobby in one click.',
    placement: 'top',
  },
];

/**
 * Return the ordered list of tour steps for a given mode and auth state.
 */
export function getTourSteps(mode = TOUR_MODES.FULL, { isSignedIn = false } = {}) {
  let rawSteps;
  if (mode === TOUR_MODES.CREATE) {
    rawSteps = CREATE_ROOM_STEPS;
  } else if (mode === TOUR_MODES.JOIN) {
    rawSteps = JOIN_ROOM_STEPS;
  } else {
    rawSteps = [...LANDING_STEPS, ...CREATE_ROOM_STEPS, ...JOIN_ROOM_STEPS];
  }

  return rawSteps.filter((step) => !(step.requiresSignedOut && isSignedIn));
}
