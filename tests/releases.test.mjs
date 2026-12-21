import test from 'node:test';
import assert from 'node:assert/strict';
import { installers, latestInstallers, RELEASES } from '../lib/releases.mjs';

function asset(name) {
  return { name, size: 100, state: 'uploaded', browser_download_url: RELEASES + '/download/v1/' + name };
}

const stable = {
  draft: false, prerelease: false, published_at: '2026-12-20', tag_name: 'v1',
  assets: ['Intel.dmg', 'arm64.dmg', 'win.exe', 'win.msi', 'linux.AppImage', 'linux.deb', 'linux.rpm'].map(asset),
};

test('look up the stable release independently of paginated prereleases', async () => {
  const packages = await latestInstallers(undefined, async url => {
    assert.equal(url, 'https://api.github.com/repos/airframesio/airwaves-flasher/releases/latest');
    return { ok: true, json: async () => stable };
  });
  assert.equal(packages.length, stable.assets.length);
});

test('distinguish no published release from a failed lookup', async () => {
  assert.deepEqual(await latestInstallers(undefined, async () => ({ status: 404 })), []);
  await assert.rejects(latestInstallers(undefined, async () => ({ status: 403 })));
  assert.throws(() => installers({ message: 'invalid response' }));
});

test('no installers for unpublished, draft, prerelease or source-only releases', () => {
  assert.deepEqual(installers({ ...stable, published_at: null }), []);
  assert.deepEqual(installers({ ...stable, draft: true }), []);
  assert.deepEqual(installers({ ...stable, prerelease: true }), []);
  assert.deepEqual(installers({ ...stable, assets: [] }), []);
});

test('show only uploaded packages on the selected release', () => {
  const invalid = [asset('src.zip'), asset('win.msi.sig'), { ...asset('a.exe'), size: 0 },
    { ...asset('a.dmg'), state: 'starter' }, { ...asset('a.exe'), browser_download_url: 'https://example.org/a.exe' },
    { ...asset('old.exe'), browser_download_url: RELEASES + '/download/v0/old.exe' }];
  const list = installers({ ...stable, assets: stable.assets.concat(invalid) });
  assert.deepEqual(list.map(i => i.href), stable.assets.map(a => a.browser_download_url));
  assert.deepEqual(list.map(i => i.platform), ['macOS', 'macOS', 'Windows', 'Windows', 'Linux', 'Linux', 'Linux']);
});

test('identify the host architecture and show only complete SHA-256 digests', () => {
  const files = [
    {...asset('Flasher_0.2.0_aarch64.dmg'), digest: 'sha256:' + 'a'.repeat(64)},
    {...asset('Flasher_0.2.0_x64.dmg'), digest: 'sha256:abc'},
    asset('Flasher_0.2.0_x64-setup.exe'),
    asset('Flasher-0.2.0-1.x86_64.rpm'),
    asset('Flasher_0.2.0_amd64.deb'),
  ];
  const packages = installers({ ...stable, assets: files });
  assert.deepEqual(packages.map(p => p.kind), ['v1 · Apple silicon', 'v1 · Intel', 'v1 · x86-64', 'v1 · x86-64', 'v1 · x86-64']);
  assert.equal(packages[0].checksum, 'a'.repeat(64));
  assert(packages.slice(1).every(p => p.checksum === null));
});
