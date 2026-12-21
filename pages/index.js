import { useEffect, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import ProductPreview from '../components/ProductPreview';
import { guides } from '../lib/guides.mjs';
import { event } from '../lib/gtag';
import { useReveal } from '../lib/useFx';
import { latestInstallers, RELEASES, SOURCE } from '../lib/releases.mjs';

const AIRWAVES_OS = 'https://github.com/airframesio/airwaves-os/releases';
const GUIDE = 'https://docs.airframes.io/docs/aros/download/';
const SITE_URL = 'https://flasher.airwavesos.com';
const SOCIAL_IMAGE = `${SITE_URL}/airwaves-flasher-social.png`;

const STATS = [
  ['Images', 'Airwaves OS releases and local files'],
  ['Verify', 'Signed releases and read-back checks'],
  ['Configure', 'AWCFG first-boot settings'],
  ['Desktop', 'macOS, Windows and Linux'],
];

const FEATURES = [
  {
    n: '01',
    name: 'Airwaves image catalog',
    desc: 'Choose a board and version, or build a Live USB to try Airwaves OS on an x86 UEFI PC. Flasher checks signed release checksums before writing.',
    signal: 'Board and release channel',
  },
  {
    n: '02',
    name: 'Image and drive checks',
    desc: 'Resume interrupted downloads when caching and the server allow it. Flasher checks the expanded size before erasing and can read the drive back to verify the write.',
    signal: 'download hash + read-back hash',
  },
  {
    n: '03',
    name: 'Confirm the destination',
    desc: 'Review the drive name and capacity before you confirm. The writer checks again in case the drive changed while the image was downloading.',
    signal: 'safe target selection',
  },
  {
    n: '04',
    name: 'Airwaves OS first boot',
    desc: 'Save a profile with a hostname, network name, time zone, public SSH keys and update channel. Flasher leaves passwords out and reads back the settings it writes.',
    signal: 'airwaves-install.json',
  },
  {
    n: '05',
    name: 'Find your receiver',
    desc: 'Once your receiver boots, search the local network and open its dashboard by hostname. Export a diagnostic report if flashing fails.',
    signal: 'Local network discovery',
  },
  {
    n: '06',
    name: 'Custom and offline images',
    desc: 'Choose an IMG, RAW or ISO from your computer. Flasher reads XZ, GZ, ZST and ZIP files directly. A ZIP must contain a single disk image.',
    signal: 'Optional file SHA-256',
  },
];

const RESOURCES = [
  {
    platform: 'Installation guide',
    kind: 'Step by step',
    detail: 'Choose a board image, check its SHA-256 and write it with another imager.',
    href: GUIDE,
    action: 'Read the guide',
  },
  {
    platform: 'Airwaves OS images',
    kind: 'SD card or USB',
    detail: 'Look for the matching .img.xz, SHA256SUMS and SHA256SUMS.minisig in the release assets.',
    href: AIRWAVES_OS,
    action: 'Browse images',
  },
  {
    platform: 'Build from source',
    kind: 'For developers',
    detail: 'Get the desktop app source, prerequisites and build commands for your computer.',
    href: SOURCE + '#develop',
    action: 'Build Flasher',
  },
];

const LINKS = [
  {
    label: 'Airwaves Flasher source',
    desc: 'Desktop app source, release workflow, and implementation notes.',
    href: SOURCE,
  },
  {
    label: 'Airwaves OS images',
    desc: 'Operating system releases, image assets, update manifests, and docs.',
    href: AIRWAVES_OS,
  },
  {
    label: 'Airframes',
    desc: 'The open aviation and maritime data platform behind Airwaves OS.',
    href: 'https://airframes.io',
  },
];

export default function Home() {
  useReveal();
  const [guide, setGuide] = useState(guides[0]);
  const [packages, setPackages] = useState([]);
  const [status, setStatus] = useState('Check GitHub for published installers or follow the manual installation guide.');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let active = true;
    async function checkReleases() {
      try {
        const available = await latestInstallers(controller.signal);
        if (!active) return;
        setPackages(available);
        setStatus(available.length
          ? 'Choose the installer for the computer you’re using to write the card. If your platform is missing, follow the manual guide below.'
          : 'No stable desktop installers are available yet. You can install Airwaves OS today with the manual guide below.');
      } catch {
        if (active) setStatus('Couldn’t check for installers. Open GitHub releases to check directly, or use the manual guide below.');
      } finally {
        clearTimeout(timer);
      }
    }
    checkReleases();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const track = (action, label, category = 'cta') => () =>
    event({ action, category, label, value: 1 });

  return (
    <>
      <Head>
        <title>Airwaves Flasher - Get Airwaves OS onto your device</title>
        <meta
          name="description"
          content="Write an Airwaves OS release or a local IMG, RAW or ISO to an SD card or USB drive. Check the image, verify the write and configure Airwaves OS first boot."
        />
        <meta property="og:title" content="Airwaves Flasher" />
        <meta
          property="og:description"
          content="Open-source like Airwaves OS. Flash Airwaves OS to SD cards and USB drives with image catalogs, verification, and first-boot configuration."
        />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={SOCIAL_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Airwaves Flasher" />
        <meta
          name="twitter:description"
          content="Open-source desktop app for flashing, verifying, and first-boot configuring Airwaves OS media."
        />
        <meta name="twitter:image" content={SOCIAL_IMAGE} />
      </Head>

      <SiteNav />

      <main id="top">
        <section className="hero">
          <div className="hero__grid container">
            <div className="hero__copy" data-reveal>
              <p className="hero__chip mono">
                <span className="dot dot--live" /> Open-source desktop image writer
              </p>
              <h1 className="hero__title">Airwaves Flasher</h1>
              <p className="hero__sub">
                Flash an Airwaves OS release or your own disk image to an SD card or USB drive. Check the result before you boot.
              </p>
              <div className="hero__cta">
                <a className="btn btn--primary" href="#download" onClick={track('download_click', 'hero')}>
                  Installation options <span className="btn__arrow" aria-hidden="true">&rarr;</span>
                </a>
                <a
                  className="btn btn--ghost"
                  href={GUIDE}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={track('guide_click', 'hero', 'outbound_link')}
                >
                  Read the guide
                </a>
              </div>
              <div className="hero__platforms mono" aria-label="Supported desktop platforms">
                <span>macOS</span>
                <span>Windows</span>
                <span>Linux</span>
              </div>
            </div>

            <div className="hero__preview" data-reveal style={{ '--d': '120ms' }}>
              <ProductPreview compact />
            </div>
          </div>
        </section>

        <section className="stats container" aria-label="Airwaves Flasher highlights">
          {STATS.map(([n, l], i) => (
            <div className="stats__item" key={l} data-reveal style={{ '--d': `${i * 70}ms` }}>
              <span className="stats__num mono">{n}</span>
              <span className="stats__label">{l}</span>
            </div>
          ))}
        </section>

        <section className="preview-section section" id="preview">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Preview</p>
              <h2 className="section__title">
                From image to SD card or USB drive.
              </h2>
              <p className="section__lede">
                Choose a release by board, or open a file on your computer. Check the destination and let Flasher verify the write.
              </p>
            </header>
            <div data-reveal style={{ '--d': '90ms' }}>
              <ProductPreview />
            </div>
          </div>
        </section>

        <section className="features section" id="features">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Built for Airwaves OS</p>
              <h2 className="section__title">
                Prepare a receiver or write a custom image.
              </h2>
              <p className="section__lede">
                Airwaves OS images can include your first-boot settings. Other disk images are written as supplied.
              </p>
            </header>

            <div className="feature-grid">
              {FEATURES.map((feature, i) => (
                <article className="feature" key={feature.name} data-reveal style={{ '--d': `${(i % 3) * 70}ms` }}>
                  <span className="feature__n mono">{feature.n}</span>
                  <h3>{feature.name}</h3>
                  <p>{feature.desc}</p>
                  <span className="feature__signal mono">{feature.signal}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="workflow section" id="workflow">
          <div className="container workflow__grid">
            <div className="workflow__copy" data-reveal>
              <p className="section__ch mono">Workflow</p>
              <h2 className="section__title">
                What would you like to do?
              </h2>
              <p className="section__lede">
                Select a task to see the steps in Flasher. The manual guide covers installation with another image writer.
              </p>
              <div className="workflow__choices" role="group" aria-label="Installation task">
                {guides.map(item => (
                  <button key={item.label} type="button" aria-controls="task-steps"
                    aria-pressed={item === guide} onClick={() => setGuide(item)}>
                    {item.label}
                  </button>
                ))}
              </div>
              <h3 aria-live="polite">{guide.title}</h3>
              <a
                className="btn btn--primary"
                href={GUIDE}
                target="_blank"
                rel="noopener noreferrer"
                onClick={track('guide_click', 'workflow', 'outbound_link')}
              >
                Installation guide <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </a>
            </div>

            <ol className="workflow__steps" aria-label={guide.title} id="task-steps">
              {guide.steps.map(([title, desc], i) => (
                <li key={title}>
                  <span className="workflow__num mono">Step {i + 1}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="download section" id="download">
          <div className="container">
            <header className="section__head download__head" data-reveal>
              <p className="section__ch mono">Install</p>
              <h2 className="section__title">
                Get started with <em>Airwaves OS</em>.
              </h2>
              <p className="section__lede" role="status">{status}</p>
            </header>

            <div className="download__grid">
              {[...packages, ...RESOURCES].map((item) => (
                <a
                  key={item.href}
                  className="download-card"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={track(item.href.startsWith(RELEASES) ? 'download_platform' : 'install_resource', item.platform, 'outbound_link')}
                >
                  <span className="download-card__platform">{item.platform}</span>
                  <span className="download-card__kind mono">{item.kind}</span>
                  <span className="download-card__detail">{item.detail}</span>
                  <span className="download-card__action mono">{item.action} ↗</span>
                </a>
              ))}
            </div>

            {packages.some(item => item.checksum) && (
              <details className="checksums">
                <summary>Check an installer’s SHA-256</summary>
                <p>Compare your downloaded file with the digest GitHub reports for that exact installer. Stop if they differ.</p>
                <dl>{packages.filter(item => item.checksum).map(item => (
                  <div key={item.href}>
                    <dt>{item.detail}</dt>
                    <dd><code>{item.checksum}</code></dd>
                  </div>
                ))}</dl>
              </details>
            )}
            <aside className="download__note" data-reveal>
              <div>
                <span className="download__noteLabel mono">Flasher releases</span>
                <p>See published builds on GitHub. In Flasher, use Settings to check for desktop updates.</p>
              </div>
              <a
                className="btn btn--ghost"
                href={RELEASES}
                target="_blank"
                rel="noopener noreferrer"
                onClick={track('releases_click', 'download', 'outbound_link')}
              >
                GitHub releases
              </a>
            </aside>
          </div>
        </section>

        <section className="source section" id="source">
          <div className="container source__grid">
            <div className="source__brand" data-reveal>
              <Image src="/airframes-logo.svg" alt="Airframes" width={54} height={54} />
              <h2>
                Built by the Airwaves OS and Airframes team.
              </h2>
              <p>
                Flasher and Airwaves OS are open source. Explore the code, check release notes or report a problem on GitHub.
              </p>
            </div>

            <div className="source__links">
              {LINKS.map((link, i) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                  data-reveal
                  style={{ '--d': `${i * 80}ms` }}
                  onClick={track('source_link_click', link.label, 'outbound_link')}
                >
                  <span>{link.label}</span>
                  <p>{link.desc}</p>
                  <strong className="mono">Open</strong>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
