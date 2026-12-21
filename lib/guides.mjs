const drive = ['Confirm the drive', 'Back up the target. Flashing erases the entire drive. Match its name and capacity, then leave read-back verification enabled.'];
const signed = ['Check the release', 'Flasher verifies the publisher’s signature on the checksum list, checks the image hash and makes sure the expanded image fits before erasing.'];

export const guides = [
  {
    label: 'Board image',
    title: 'Set up a receiver',
    steps: [
      ['Pick your board', 'Choose Airwaves OS releases, then your exact board and version. Start with stable. The Rpi4b image supports Raspberry Pi 3 and 4 only.'],
      drive,
      ['Prepare first boot', 'Choose a unique hostname, Wi-Fi, time zone and public SSH keys. Saved profiles keep your network name. Re-enter the password each time.'],
      signed,
      ['Open the dashboard', 'After verification, eject the drive and boot the receiver. On the same network, choose Find receivers on this network. Confirm the hostname before opening its dashboard.'],
    ],
  },
  {
    label: 'x86 Live USB',
    title: 'Boot a PC from USB',
    steps: [
      ['Check the computer', 'Use a 64-bit x86 PC with UEFI firmware. Have a spare USB drive ready.'],
      ['Choose the installer', 'In Airwaves OS releases, choose x86 Live USB installer. The PC disk image is for writing a system directly to its destination.'],
      drive,
      signed,
      ['Boot from USB', 'Eject the drive, insert it into the PC and select it in the UEFI boot menu. Try Airwaves OS first. Installing to an internal disk is a separate decision that can erase that disk.'],
    ],
  },
  {
    label: 'Custom image',
    title: 'Write a file from your computer',
    steps: [
      ['Open a local image', 'Choose Custom image for IMG, RAW or ISO. XZ, gzip, Zstandard and single-image ZIP files work directly, even offline.'],
      ['Check the file', 'Confirm the image supports your hardware and USB or SD boot. Enter the publisher’s SHA-256 for the file you selected, including its compression.'],
      drive,
      ['Review your settings', 'Leave Airwaves OS customization off for other operating systems. Enable it only for a trusted Airwaves OS build with first-boot support.'],
      ['Verify and eject', 'Wait for read-back to finish and eject the drive. A verified copy can still be incompatible with the target hardware. Follow the publisher’s boot instructions.'],
    ],
  },
  {
    label: 'Recovery',
    title: 'Recover a receiver',
    steps: [
      ['Identify the problem', 'If a download stopped, retry with caching enabled to resume on supported servers. If writing stopped, rewrite and verify the drive before booting.'],
      ['Check the network', 'For a missing receiver, allow time for first boot. Check the router’s client list if local discovery is unavailable.'],
      ['Prepare settings', 'To correct first-boot settings, open the Airwaves OS customization step and export a recovery ZIP. A Wi-Fi password included by choice is plain text. Keep the ZIP private.'],
      ['Apply the settings', 'Power off the receiver. Back up the AWCFG volume and extract airwaves-install.json and apply.conf to its root. Eject the drive and boot again.'],
      ['Collect diagnostics', 'If writing fails, open Diagnostics & export on the result screen. Review the report before sharing. It omits network names, credentials, file paths and drive identifiers.'],
    ],
  },
];
