/**
 * Public privacy and support pages for the App Store / Google Play listings
 * (/privacy and /support, no sign-in). Every statement is tied to the code:
 * mobile/lib/api.ts and mobile/lib/voice.ts (what the app sends),
 * src/voice/chained.ts, src/core/anthropic.ts, src/voice/elevenlabs.ts and
 * src/notify/push.ts (service providers), src/core/config.ts retention defaults.
 *
 * The contact address comes from JENNIFER_CONTACT_EMAIL (Render environment);
 * until it is set the pages say so instead of inventing one.
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const LEGAL_UPDATED = '3 December 2026';

function contact(env: NodeJS.ProcessEnv) {
  const email = (env.JENNIFER_CONTACT_EMAIL ?? '').trim();
  const publisher = esc((env.JENNIFER_PUBLISHER ?? 'B&B Global Services').trim());
  const valid = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email);
  return {
    publisher,
    line: valid ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '<em>contact email not set yet (JENNIFER_CONTACT_EMAIL)</em>',
  };
}

const page = (title: string, body: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font:16px/1.55 -apple-system,system-ui,sans-serif;max-width:720px;margin:0 auto;padding:28px 20px 60px;color:#1d232b;background:#fff}h1{font-size:28px}h2{font-size:19px;margin-top:28px}li{margin:4px 0}small{color:#5c6673}</style></head><body>${body}</body></html>`;

export function privacyHtml(env: NodeJS.ProcessEnv = process.env): string {
  const c = contact(env);
  return page('Jennifer: privacy policy', `
<h1>Jennifer privacy policy</h1>
<p><small>Last updated ${LEGAL_UPDATED}. Published by ${c.publisher}.</small></p>
<p>Jennifer is a personal assistant. The Jennifer app on iPhone, iPad and Android is the phone side of a Jennifer server: it only works after you connect it to that server with a one-time code made in Jennifer on the web, and it only talks to that server.</p>
<h2>What the app sends to your Jennifer server</h2>
<ul>
<li>What you type to Jennifer, and your approvals or cancellations of actions she has prepared.</li>
<li>Voice recordings, only while you are talking to her. The recording is uploaded to be turned into text and the copy on the phone is deleted after the upload.</li>
<li>Text you ask her to read aloud.</li>
<li>When you connect the app: the platform (iOS or Android), its version and a device label, so you can see and revoke the app under Settings &rarr; Devices on the web.</li>
<li>If you turn on notifications: a push notification token for this device.</li>
</ul>
<p>The app shows information that already lives on your Jennifer server (your calendar, conversations, actions waiting for you, memories waiting for review). It does not read your contacts, photos or location.</p>
<h2>What stays on the phone</h2>
<ul><li>The app's sign-in for your server, kept in the system's secure storage (Keychain on iOS, Keystore on Android). Signing out deletes it.</li><li>Temporary audio files for recordings and spoken replies, deleted after use.</li></ul>
<h2>Who helps the server do the work</h2>
<p>To answer you, the Jennifer server sends the relevant text or audio to these service providers, under their own terms:</p>
<ul>
<li>OpenAI: speech to text, text to speech and the language model.</li>
<li>Anthropic: the language model, when the server is set up to use Claude.</li>
<li>ElevenLabs: Jennifer's voice, when the server is set up to use it.</li>
<li>Expo, Apple and Google: delivering notifications to your phone.</li>
<li>Render: hosting of the server and its database.</li>
</ul>
<h2>What we don't do</h2>
<ul><li>No advertising and no advertising identifiers.</li><li>No analytics or tracking tools in the app.</li><li>Your data is not sold or used to track you across other companies' apps or websites.</li></ul>
<h2>How long data is kept</h2>
<p>By default the server deletes stored messages after 365 days, call records after 90 days, its audit log after 730 days and feedback after 365 days. Memories and imported history stay until you delete them.</p>
<h2>Your choices</h2>
<ul>
<li>Sign out in the app (Settings &rarr; Sign out on this device), or revoke it on the web under Settings &rarr; Devices.</li>
<li>Microphone and notification access can be turned off at any time in the phone's settings.</li>
<li>To ask for a copy or deletion of your data, write to ${c.line}.</li>
</ul>
<h2>Children</h2>
<p>Jennifer is not meant for children under 13.</p>
<h2>Contact</h2>
<p>${c.publisher}: ${c.line}</p>
`);
}

export function supportHtml(env: NodeJS.ProcessEnv = process.env): string {
  const c = contact(env);
  return page('Jennifer: support', `
<h1>Jennifer support</h1>
<h2>Connect the app</h2>
<ol>
<li>Open Jennifer on the web (on your computer or in Safari) and go to Settings &rarr; Connect the iPhone app &rarr; Make a code. You confirm with your passkey.</li>
<li>Open the app and type the code. It works once and expires after 10 minutes.</li>
<li>The app now has its own session, listed under Settings &rarr; Devices on the web, where you can revoke it.</li>
</ol>
<h2>Common problems</h2>
<ul>
<li><strong>"That code is wrong or expired"</strong>: make a new code on the web; each code works once, for 10 minutes.</li>
<li><strong>"Too many wrong codes"</strong>: wait 10 minutes, then make a new code.</li>
<li><strong>"Jennifer is unreachable"</strong>: check your connection; if it keeps happening, the server may be restarting. Try again in a minute.</li>
<li><strong>"Please connect the app again"</strong>: the app's session was revoked or expired. Make a new code on the web.</li>
<li><strong>Jennifer can't hear you</strong>: allow the microphone for Jennifer in the phone's settings.</li>
<li><strong>A sensitive action asks for identity confirmation</strong>: some actions need a recent passkey confirmation on the web first. This is on purpose.</li>
</ul>
<h2>Contact</h2>
<p>${c.publisher}: ${c.line}</p>
<p><a href="/privacy">Privacy policy</a></p>
`);
}
