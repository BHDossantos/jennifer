import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateMobileConfig } from '../scripts/check-mobile-config.mjs';
const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
const eas = JSON.parse(readFileSync(new URL('../eas.json', import.meta.url), 'utf8'));

test('checked-in iOS and Android configuration is complete', () => {
  assert.deepEqual(validateMobileConfig(app, eas), []);
});
test('missing native identifiers are rejected', () => {
  const invalid = structuredClone(app); delete invalid.expo.android.package; delete invalid.expo.ios.bundleIdentifier;
  assert.equal(validateMobileConfig(invalid, eas).length, 2);
});
test('missing EAS project linkage is rejected', () => {
  const invalid = structuredClone(app); delete invalid.expo.extra.eas.projectId;
  assert.match(validateMobileConfig(invalid, eas).join(), /project ID/);
});
for (const url of ['', 'http://example.test', 'https://localhost', 'https://[::1]', 'https://user:password@example.test']) {
  test(`invalid production API URL is rejected: ${url || '(missing)'}`, () => {
    const invalid = structuredClone(eas); invalid.build.production.env.EXPO_PUBLIC_JENNIFER_API_URL = url;
    assert.match(validateMobileConfig(app, invalid).join(), /production/);
  });
}
test('missing profile is rejected', () => {
  const invalid = structuredClone(eas); delete invalid.build.preview;
  assert.match(validateMobileConfig(app, invalid).join(), /preview/);
});
test('missing app icon is rejected', () => {
  const invalid = structuredClone(app); delete invalid.expo.icon;
  assert.match(validateMobileConfig(invalid, eas).join(), /icon/);
});
test('app icon is a 1024px PNG', () => {
  const icon = readFileSync(new URL('../assets/icon.png', import.meta.url));
  assert.equal(icon.subarray(1, 4).toString(), 'PNG');
  assert.equal(icon.readUInt32BE(16), 1024); assert.equal(icon.readUInt32BE(20), 1024);
});

test('store screenshot sample data cannot be enabled in an EAS build profile', () => {
  for (const name of Object.keys(eas.build)) assert.equal(eas.build[name].env?.EXPO_PUBLIC_STORE_SCREENSHOTS, undefined, name);
  const invalid = structuredClone(eas); invalid.build.production.env.EXPO_PUBLIC_STORE_SCREENSHOTS = '1';
  assert.match(validateMobileConfig(app, invalid).join(), /production must not set EXPO_PUBLIC_STORE_SCREENSHOTS/);
});
test('only the store screenshot workflow turns on store screenshot mode', () => {
  const dirs = [new URL('../../.github/workflows/', import.meta.url), new URL('../.eas/workflows/', import.meta.url)];
  const users = [];
  for (const dir of dirs) for (const f of readdirSync(dir)) if (readFileSync(new URL(f, dir), 'utf8').includes('EXPO_PUBLIC_STORE_SCREENSHOTS')) users.push(f);
  assert.deepEqual(users, ['store-screenshots.yml']);
});
