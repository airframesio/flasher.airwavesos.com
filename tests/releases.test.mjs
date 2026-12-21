import test from 'node:test';
import assert from 'node:assert/strict';
import { installers, RELEASES } from '../lib/releases.mjs';

function asset(name) {
  return { name, size: 100, state: 'uploaded', browser_download_url: RELEASES + '/download/v1/' + name };
}

const stable = {
  draft: false, prerelease: false, published_at: '2026-12-20', tag_name: 'v1',
  assets: ['Intel.dmg', 'arm64.dmg', 'win.exe', 'win.msi', 'linux.AppImage', 'linux.deb', 'linux.rpm'].map(asset),
};

test('no installers for empty, draft-only, prerelease-only or source-only releases', () => {
  assert.deepEqual(installers([]), []);
  assert.deepEqual(installers([{ ...stable, draft: true }, { ...stable, prerelease: true }]), []);
  assert.deepEqual(installers([{ ...stable, assets: [] }, stable]), []);
  assert.throws(() => installers({ message: 'rate limited' }));
});

test('show only uploaded packages on the selected release', () => {
  const invalid = [asset('src.zip'), asset('win.msi.sig'), { ...asset('a.exe'), size: 0 },
    { ...asset('a.dmg'), state: 'starter' }, { ...asset('a.exe'), browser_download_url: 'https://example.org/a.exe' },
    { ...asset('old.exe'), browser_download_url: RELEASES + '/download/v0/old.exe' }];
  const list = installers([{ ...stable, prerelease: true }, { ...stable, assets: stable.assets.concat(invalid) }]);
  assert.deepEqual(list.map(i => i.href), stable.assets.map(a => a.browser_download_url));
  assert.deepEqual(list.map(i => i.platform), ['macOS', 'macOS', 'Windows', 'Windows', 'Linux', 'Linux', 'Linux']);
});
