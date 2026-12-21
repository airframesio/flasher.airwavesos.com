import { useEffect, useState } from 'react';
import Image from 'next/image';
import { event } from '../lib/gtag';

const SCREENS = [
  {
    id: 'image',
    label: 'Image',
    title: 'Choose a release or local file',
    note: 'Browse by board and version or open your own disk image.',
    img: {
      dark: '/screenshots/choose-image.png',
      light: '/screenshots/light/choose-image.png',
    },
  },
  {
    id: 'custom',
    label: 'Custom',
    title: 'Check a file on your computer',
    note: 'Enter the SHA-256 from the publisher for the exact file you picked.',
    img: {
      dark: '/screenshots/custom-image.png',
      light: '/screenshots/light/custom-image.png',
    },
  },
  {
    id: 'storage',
    label: 'Storage',
    title: 'Choose removable media safely',
    note: 'System drives stay out of the normal target list before the helper writes.',
    img: {
      dark: '/screenshots/choose-storage.png',
      light: '/screenshots/light/choose-storage.png',
    },
  },
  {
    id: 'customize',
    label: 'Customize',
    title: 'Set up Airwaves OS first boot',
    note: 'Hostname, Wi-Fi, SSH keys, timezone, and update channel can be written up front.',
    img: {
      dark: '/screenshots/customize.png',
      light: '/screenshots/light/customize.png',
    },
  },
  {
    id: 'write',
    label: 'Write',
    title: 'Check, write and verify',
    note: 'Check expanded size before erasing and verify the drive after writing.',
    img: {
      dark: '/screenshots/writing.png',
      light: '/screenshots/light/writing.png',
    },
  },
  {
    id: 'done',
    label: 'Boot',
    title: 'Find the receiver after first boot',
    note: 'Check the hostname before you open the dashboard on your network.',
    img: {
      dark: '/screenshots/done.png',
      light: '/screenshots/light/done.png',
    },
  },
];

export default function ProductPreview({ compact = false }) {
  const [active, setActive] = useState(0);
  const [siteTone, setSiteTone] = useState('dark');
  const [toneOverride, setToneOverride] = useState(null);
  const screen = SCREENS[active];
  const tone = toneOverride || siteTone;

  const select = (i) => {
    setActive(i);
    event({ action: 'preview_tab', category: 'engagement', label: SCREENS[i].id, value: 1 });
  };

  const selectTone = (nextTone) => {
    setToneOverride(nextTone);
    event({ action: 'preview_theme', category: 'engagement', label: nextTone, value: 1 });
  };

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setSiteTone(root.dataset.theme === 'light' ? 'light' : 'dark');
    read();

    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`preview ${compact ? 'preview--compact' : ''}`}>
      <div className="preview__media">
        <Image
          key={`${screen.id}-${tone}`}
          src={screen.img[tone]}
          alt={`Airwaves Flasher ${screen.label.toLowerCase()} screen`}
          fill
          sizes={compact ? '(max-width: 900px) 100vw, 44vw' : '(max-width: 900px) 100vw, 68vw'}
          priority={compact}
        />
      </div>
      <div className="preview__bar">
        <div className="preview__copy">
          <strong>{screen.title}</strong>
          <span>{screen.note}</span>
        </div>
        <div className="preview__actions">
          <div className="preview__theme" aria-label="Screenshot color mode">
            <button
              type="button"
              aria-pressed={tone === 'light'}
              className={tone === 'light' ? 'is-active' : undefined}
              onClick={() => selectTone('light')}
            >
              Light
            </button>
            <button
              type="button"
              aria-pressed={tone === 'dark'}
              className={tone === 'dark' ? 'is-active' : undefined}
              onClick={() => selectTone('dark')}
            >
              Dark
            </button>
          </div>
          <div className="preview__tabs" role="group" aria-label="Product preview screens">
            {SCREENS.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={i === active}
                className={i === active ? 'is-active' : undefined}
                onClick={() => select(i)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
