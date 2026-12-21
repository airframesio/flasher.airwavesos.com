export const SOURCE = 'https://github.com/airframesio/airwaves-flasher';
export const RELEASES = SOURCE + '/releases';
// Use GitHub’s selected stable release even when many prereleases are newer.
const RELEASE_API = 'https://api.github.com/repos/airframesio/airwaves-flasher/releases/latest';

export async function latestInstallers(signal, request = fetch) {
  const response = await request(RELEASE_API, { signal });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error('Release lookup failed');
  return installers(await response.json());
}

const formats = [
  ['macOS', /\.dmg$/i],
  ['Windows', /\.(?:msi|exe)$/i],
  ['Linux', /\.(?:appimage|deb|rpm)$/i],
];

function architecture(name) {
  if (/(?:^|[._-])(?:aarch64|arm64)(?:[._-]|$)/i.test(name)) return /\.dmg$/i.test(name) ? 'Apple silicon' : 'ARM64';
  if (/(?:^|[._-])(?:x64|x86_64|amd64|intel)(?:[._-]|$)/i.test(name)) return /\.dmg$/i.test(name) ? 'Intel' : 'x86-64';
  return '';
}

// Never mix installers from different versions. A source-only release has no installers.
export function installers(release) {
  if (!Array.isArray(release?.assets) || !release.tag_name) throw new Error('Invalid release');
  if (release.draft !== false || release.prerelease !== false || !release.published_at) return [];

  const prefix = RELEASES + '/download/' + encodeURIComponent(release.tag_name) + '/';
  return formats.flatMap(([platform, pattern]) =>
    release.assets.filter(asset =>
      asset?.state === 'uploaded' && asset.size > 0 && pattern.test(asset.name) &&
      !/[\/\\]/.test(asset.name) &&
      asset.browser_download_url === prefix + encodeURIComponent(asset.name)
    ).map(asset => ({
      platform,
      kind: [release.tag_name, architecture(asset.name)].filter(Boolean).join(' · '),
      checksum: /^sha256:[0-9a-f]{64}$/i.test(asset.digest) ? asset.digest.slice(7) : null,
      detail: asset.name,
      href: asset.browser_download_url,
      action: 'Download ' + asset.name.split('.').pop(),
    }))
  );
}
