/**
 * Store screenshot mode.
 *
 * On only when the JavaScript bundle is built with EXPO_PUBLIC_STORE_SCREENSHOTS=1,
 * which only .github/workflows/store-screenshots.yml does. It feeds the sample data
 * below into the real screens so App Store / Google Play screenshots can show the
 * app past the connect step without touching anyone's Jennifer server.
 *
 * Never set this in eas.json or any release workflow: scripts/check-mobile-config.mjs
 * and test/config.test.mjs fail the build if it appears there.
 *
 * Everything below is invented sample text. Keep it generic: no real names,
 * addresses, phone numbers or messages.
 */
export const STORE_SCREENSHOTS = process.env.EXPO_PUBLIC_STORE_SCREENSHOTS === '1';

/** Opening conversation on the Jennifer tab. */
export const SAMPLE_CHAT: { role: 'you' | 'jennifer'; text: string }[] = [
  { role: 'jennifer', text: 'Good morning. Tap the circle and talk to me, or type below.' },
  { role: 'you', text: 'What do I need to deal with before lunch?' },
  {
    role: 'jennifer',
    text: 'Two things. The venue wants a final headcount for Friday, and I drafted a reply for you to approve. Your 9:30 design review moved to 10:00, so you have a free half hour first.',
  },
  { role: 'you', text: 'Send the headcount as 24 and push my 4 pm call to tomorrow.' },
  { role: 'jennifer', text: 'Done drafting both. They are waiting in Approvals so you can check them before anything goes out.' },
];

const today = {
  brief: {
    today: [
      { time: '10:00', title: 'Design review with the product team' },
      { time: '12:30', title: 'Lunch with a new client' },
      { time: '15:00', title: 'Pick up the dry cleaning' },
      { time: '18:30', title: 'Gym' },
    ],
    failures: [],
  },
  awaitingDecision: [
    { id: 'a1', subject: 'Final headcount for Friday', recipients: ['events@example.com'] },
    { id: 'a2', subject: 'Move the 4 pm call to tomorrow', recipients: ['partner@example.com'] },
    { id: 'a3', subject: 'Book a table for four on Saturday' },
  ],
  configWarnings: [],
};

const debrief = { sent: [1, 2, 3, 4], received: { email: 18, sms: 6 }, handled: [1, 2, 3, 4, 5, 6, 7] };

const actions = [
  {
    id: 'a1',
    state: 'awaiting_decision',
    subject: 'Final headcount for Friday',
    recipients: ['events@example.com'],
    body: 'Hi, thanks for holding the room. We will be 24 people on Friday, arriving around 7 pm. Could you confirm the vegetarian option is still available? Best regards',
  },
  {
    id: 'a2',
    state: 'awaiting_decision',
    subject: 'Move the 4 pm call to tomorrow',
    recipients: ['partner@example.com'],
    body: 'Something came up this afternoon. Could we move our call to tomorrow at the same time? Sorry for the short notice.',
  },
  {
    id: 'a3',
    state: 'awaiting_decision',
    subject: 'Book a table for four on Saturday',
    body: 'Reserve a table for four at 8 pm on Saturday at the Italian place you saved last month. No deposit needed.',
  },
];

const conversations = [
  { id: 'c1', channel: 'email', subject: 'Friday event: final details', lastPreview: 'Could you send the final headcount by noon?', pendingActions: 1 },
  { id: 'c2', channel: 'sms', subject: 'Plumber', lastPreview: 'I can come Thursday between 9 and 11.', pendingActions: 0 },
  { id: 'c3', channel: 'email', subject: 'Quarterly report draft', lastPreview: 'Attached is the latest version with your comments.', pendingActions: 0 },
  { id: 'c4', channel: 'email', subject: 'Call tomorrow?', lastPreview: 'Tomorrow at 4 works for me.', pendingActions: 1 },
];

const conversation = {
  conversation: { id: 'c1', subject: 'Friday event: final details' },
  messages: [
    { id: 'm1', direction: 'inbound', from: { displayName: 'Venue events team' }, body: 'Hello! Just checking in ahead of Friday. Could you send the final headcount by noon tomorrow?', at: 'Yesterday, 16:12' },
    { id: 'm2', direction: 'outbound', body: 'Thanks for checking in. I will confirm the number tomorrow morning.', at: 'Yesterday, 16:40' },
    { id: 'm3', direction: 'inbound', from: { displayName: 'Venue events team' }, body: 'Perfect. Also, let us know if anyone needs a vegetarian meal.', at: 'Today, 08:05' },
  ],
};

const memoryPending = [
  { id: 'p1', value: 'Prefers meetings after 10:00 on weekdays.' },
  { id: 'p2', value: 'Likes a short summary first, details after.' },
  { id: 'p3', value: 'Usually books a window seat on flights.' },
];

const missions = {
  missions: [
    { id: 'm1', status: 'active', name: 'Morning brief', goal: 'Every weekday at 8:00, summarize the calendar, new messages and anything waiting for a decision.' },
    { id: 'm2', status: 'active', name: 'Inbox triage', goal: 'Sort new email, draft replies for anything routine, and flag what needs a personal answer.' },
  ],
};

/** Sample answer for each API path the app calls. Writes succeed and change nothing. */
export function sampleResponse(path: string, init: RequestInit = {}): unknown {
  const p = path.split('?')[0];
  if (init.method === 'POST') {
    if (p === '/v1/chat') return { sessionId: 'sample', reply: 'Noted. I will keep it in mind.' };
    if (p === '/v1/voice/speak') return { audioBase64: '', provider: 'sample' };
    return { ok: true };
  }
  if (p === '/health') return { ok: true };
  if (p === '/v1/today') return today;
  if (p === '/v1/debrief') return debrief;
  if (p === '/v1/actions') return actions;
  if (p.startsWith('/v1/actions/')) return actions.find((a) => '/v1/actions/' + a.id === p) ?? actions[0];
  if (p === '/v1/conversations') return conversations;
  if (p.startsWith('/v1/conversations/')) return conversation;
  if (p === '/v1/missions') return missions;
  if (p === '/v1/memory/pending') return memoryPending;
  if (p === '/v1/voice') return { configured: true, settings: { mode: 'private', voiceId: 'marin' } };
  if (p === '/v1/notifications/prefs') return {};
  return {};
}
