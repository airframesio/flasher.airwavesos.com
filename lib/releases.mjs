export const SOURCE = 'https://github.com/airframesio/airwaves-flasher';
export const RELEASES = SOURCE + '/releases';
export const RELEASE_API = 'https://api.github.com/repos/airframesio/airwaves-flasher/releases?per_page=20';

const formats = [
  ['macOS', /\.dmg$/i],
  ['Windows', /\.(?:msi|exe)$/i],
  ['Linux', /\.(?:appimage|deb|rpm)$/i],
];

// Never mix installers from different versions. A source-only release has no installers.
export function installers(releases) {
  if (!Array.isArray(releases)) throw new Error('Invalid release list');
  const release = releases.find(r => r?.draft === false && r.prerelease === false && r.published_at);
  if (!Array.isArray(release?.assets) || !release.tag_name) return [];

  const prefix = RELEASES + '/download/' + encodeURIComponent(release.tag_name) + '/';
  return formats.flatMap(([platform, pattern]) =>
    release.assets.filter(asset =>
      asset?.state === 'uploaded' && asset.size > 0 && pattern.test(asset.name) &&
      asset.browser_download_url?.startsWith(prefix) &&
      new URL(asset.browser_download_url).pathname.startsWith(new URL(prefix).pathname)
    ).map(asset => ({
      platform,
      kind: release.tag_name,
      detail: asset.name,
      href: asset.browser_download_url,
      action: 'Download ' + asset.name.split('.').pop(),
    }))
  );
}
