import { ItemSubmission, StoredItem } from '../schemas/itemSchemas';

export interface CampusZone {
  name: string;
  lat: number;
  lng: number;
  safeZone: string;
}

export const CAMPUS_ZONES: CampusZone[] = [
  { name: 'Central Library Entrance', lat: 37.4275, lng: -122.1697, safeZone: 'Library Security Desk (24/7)' },
  { name: 'Student Union Cafe', lat: 37.4241, lng: -122.1705, safeZone: 'Student Union Info Booth' },
  { name: 'Engineering Hall 204', lat: 37.4288, lng: -122.1732, safeZone: 'Engineering Reception Desk' },
  { name: 'North Quad Bike Racks', lat: 37.4302, lng: -122.1681, safeZone: 'Campus Safety Kiosk North' },
  { name: 'Science Center Atrium', lat: 37.4264, lng: -122.1748, safeZone: 'Science Building Security Desk' },
  { name: 'Campus Rec Center Gym', lat: 37.4228, lng: -122.1652, safeZone: 'Rec Center Front Desk' },
];

function makeSvgPreview(bg: string, accent: string, label: string, shape: string, blurred: boolean): string {
  const filterDef = blurred ? '<defs><filter id="blur"><feGaussianBlur stdDeviation="10"/></filter></defs>' : '';
  const groupAttr = blurred ? ' filter="url(#blur)"' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">${filterDef}<rect width="256" height="256" rx="24" fill="${bg}"/><g${groupAttr}>${shape}<text x="128" y="224" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="${accent}">${label}</text></g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const NOW = Date.now();
const HOUR = 3600 * 1000;

export const SEED_FOUND_ITEMS: StoredItem[] = [
  {
    id: 'found-phone-01',
    reportType: 'FOUND',
    title: 'Smartphone in Navy MagSafe Case',
    description: 'Found a dark navy smartphone face-down on a study carrel near the Central Library second floor printers. Has a custom sunset wallpaper and sticker on the case.',
    category: 'smartphone',
    colorTags: ['navy', 'blue', 'black'],
    coordinates: { lat: CAMPUS_ZONES[0].lat, lng: CAMPUS_ZONES[0].lng, label: CAMPUS_ZONES[0].name },
    safeZoneName: CAMPUS_ZONES[0].safeZone,
    timestamp: NOW - 2 * HOUR,
    createdAt: NOW - 2 * HOUR,
    status: 'OPEN',
    imageUrl: makeSvgPreview('#0f172a', '#93c5fd', 'SMARTPHONE', '<rect x="78" y="34" width="100" height="162" rx="16" fill="#1e3a8a" stroke="#60a5fa" stroke-width="4"/><circle cx="128" cy="110" r="24" fill="#f59e0b"/>', false),
    blurredImageUrl: makeSvgPreview('#0f172a', '#93c5fd', 'PROTECTED', '<rect x="78" y="34" width="100" height="162" rx="16" fill="#1e3a8a" stroke="#60a5fa" stroke-width="4"/><circle cx="128" cy="110" r="24" fill="#f59e0b"/>', true),
    hiddenVaultClues: [
      { key: 'wallpaper', prompt: 'What is shown on the lockscreen wallpaper?', answer: 'mountain sunset' },
      { key: 'sticker', prompt: 'What sticker is attached to the back of the case?', answer: 'space shuttle' },
      { key: 'defect', prompt: 'Which corner of the screen protector has a small chip?', answer: 'top right' },
    ],
  },
  {
    id: 'found-wallet-02',
    reportType: 'FOUND',
    title: 'Brown Bifold Leather Wallet',
    description: 'Picked up a worn brown leather bifold wallet left on a patio table outside Student Union Cafe. Contains transit and library cards.',
    category: 'wallet',
    colorTags: ['brown', 'tan'],
    coordinates: { lat: CAMPUS_ZONES[1].lat, lng: CAMPUS_ZONES[1].lng, label: CAMPUS_ZONES[1].name },
    safeZoneName: CAMPUS_ZONES[1].safeZone,
    timestamp: NOW - 4 * HOUR,
    createdAt: NOW - 4 * HOUR,
    status: 'OPEN',
    imageUrl: makeSvgPreview('#27180f', '#fde68a', 'LEATHER WALLET', '<rect x="48" y="68" width="160" height="110" rx="14" fill="#78350f" stroke="#d97706" stroke-width="4"/><line x1="128" y1="68" x2="128" y2="178" stroke="#451a03" stroke-width="3"/>', false),
    blurredImageUrl: makeSvgPreview('#27180f', '#fde68a', 'PROTECTED', '<rect x="48" y="68" width="160" height="110" rx="14" fill="#78350f" stroke="#d97706" stroke-width="4"/>', true),
    hiddenVaultClues: [
      { key: 'card_front', prompt: 'Name one transit or campus card inside the front slot.', answer: 'metro pass' },
      { key: 'punch_card', prompt: 'Which campus coffee shop punch card is tucked inside?', answer: 'bean counter' },
      { key: 'initials', prompt: 'What two-letter initials are embossed inside the leather?', answer: 'A K' },
    ],
  },
  {
    id: 'found-charger-03',
    reportType: 'FOUND',
    title: '65W USB-C Laptop Charger with Sticker',
    description: 'White 65W USB-C power brick and braided cable left plugged into the wall outlet in Engineering Hall 204 after the afternoon lecture.',
    category: 'charger',
    colorTags: ['white', 'gray', 'silver'],
    coordinates: { lat: CAMPUS_ZONES[2].lat, lng: CAMPUS_ZONES[2].lng, label: CAMPUS_ZONES[2].name },
    safeZoneName: CAMPUS_ZONES[2].safeZone,
    timestamp: NOW - 3 * HOUR,
    createdAt: NOW - 3 * HOUR,
    status: 'OPEN',
    imageUrl: makeSvgPreview('#1e293b', '#f8fafc', 'USB-C CHARGER', '<rect x="68" y="56" width="120" height="120" rx="18" fill="#f1f5f9" stroke="#94a3b8" stroke-width="4"/><circle cx="128" cy="116" r="22" fill="#a855f7"/>', false),
    blurredImageUrl: makeSvgPreview('#1e293b', '#f8fafc', 'PROTECTED', '<rect x="68" y="56" width="120" height="120" rx="18" fill="#f1f5f9" stroke="#94a3b8" stroke-width="4"/>', true),
    hiddenVaultClues: [
      { key: 'sticker', prompt: 'What planet or space sticker is on the power brick?', answer: 'saturn' },
      { key: 'strap', prompt: 'What color is the Velcro cable wrap attached to the cord?', answer: 'orange' },
      { key: 'port_mark', prompt: 'What initials are written in Sharpie near the USB-C port?', answer: 'M R' },
    ],
  },
  {
    id: 'found-keys-04',
    reportType: 'FOUND',
    title: 'Keyring with 3 Keys & Blue RFID Fob',
    description: 'Found a silver split keyring with three metal keys and a blue plastic campus dorm RFID fob near the North Quad Bike Racks.',
    category: 'keys',
    colorTags: ['silver', 'blue', 'gold'],
    coordinates: { lat: CAMPUS_ZONES[3].lat, lng: CAMPUS_ZONES[3].lng, label: CAMPUS_ZONES[3].name },
    safeZoneName: CAMPUS_ZONES[3].safeZone,
    timestamp: NOW - 5 * HOUR,
    createdAt: NOW - 5 * HOUR,
    status: 'OPEN',
    imageUrl: makeSvgPreview('#0f172a', '#bae6fd', 'KEYS + FOB', '<circle cx="104" cy="86" r="30" fill="none" stroke="#cbd5e1" stroke-width="6"/><rect x="128" y="90" width="44" height="68" rx="12" fill="#2563eb"/>', false),
    blurredImageUrl: makeSvgPreview('#0f172a', '#bae6fd', 'PROTECTED', '<circle cx="104" cy="86" r="30" fill="none" stroke="#cbd5e1" stroke-width="6"/><rect x="128" y="90" width="44" height="68" rx="12" fill="#2563eb"/>', true),
    hiddenVaultClues: [
      { key: 'dorm_name', prompt: 'Which dorm name is printed on the blue RFID fob?', answer: 'oakwood hall' },
      { key: 'carabiner', prompt: 'What color is the mini carabiner clip on the ring?', answer: 'brass' },
      { key: 'key_cap', prompt: 'Which color rubber cap covers the mailbox key?', answer: 'red' },
    ],
  },
  {
    id: 'found-id-05',
    reportType: 'FOUND',
    title: 'University Student ID in Clear Lanyard',
    description: 'Student ID badge inside a vertical clear plastic sleeve with a woven lanyard, found on a bench in the Science Center Atrium.',
    category: 'id_card',
    colorTags: ['white', 'red', 'black'],
    coordinates: { lat: CAMPUS_ZONES[4].lat, lng: CAMPUS_ZONES[4].lng, label: CAMPUS_ZONES[4].name },
    safeZoneName: CAMPUS_ZONES[4].safeZone,
    timestamp: NOW - 6 * HOUR,
    createdAt: NOW - 6 * HOUR,
    status: 'OPEN',
    imageUrl: makeSvgPreview('#18181b', '#fca5a5', 'STUDENT ID', '<rect x="74" y="48" width="108" height="146" rx="10" fill="#fafafa" stroke="#ef4444" stroke-width="4"/><circle cx="128" cy="96" r="22" fill="#cbd5e1"/>', false),
    blurredImageUrl: makeSvgPreview('#18181b', '#fca5a5', 'PROTECTED', '<rect x="74" y="48" width="108" height="146" rx="10" fill="#fafafa" stroke="#ef4444" stroke-width="4"/>', true),
    hiddenVaultClues: [
      { key: 'department', prompt: 'Which academic department is listed on the ID card?', answer: 'computer science' },
      { key: 'last_four', prompt: 'What are the last 4 digits of the student ID number?', answer: '4829' },
      { key: 'back_sticker', prompt: 'What shape sticker is placed on the back of the plastic sleeve?', answer: 'gold star' },
    ],
  },
  {
    id: 'found-earbuds-06',
    reportType: 'FOUND',
    title: 'Matte Black Wireless Earbuds Case',
    description: 'Found a compact matte black wireless earbuds charging case under a treadmill at the Campus Rec Center Gym.',
    category: 'earbuds',
    colorTags: ['black', 'red'],
    coordinates: { lat: CAMPUS_ZONES[5].lat, lng: CAMPUS_ZONES[5].lng, label: CAMPUS_ZONES[5].name },
    safeZoneName: CAMPUS_ZONES[5].safeZone,
    timestamp: NOW - 1.5 * HOUR,
    createdAt: NOW - 1.5 * HOUR,
    status: 'OPEN',
    imageUrl: makeSvgPreview('#09090b', '#f87171', 'EARBUDS CASE', '<rect x="68" y="64" width="120" height="114" rx="34" fill="#27272a" stroke="#52525b" stroke-width="4"/><circle cx="128" cy="120" r="8" fill="#ef4444"/>', false),
    blurredImageUrl: makeSvgPreview('#09090b', '#f87171', 'PROTECTED', '<rect x="68" y="64" width="120" height="114" rx="34" fill="#27272a" stroke="#52525b" stroke-width="4"/>', true),
    hiddenVaultClues: [
      { key: 'ear_tips', prompt: 'What color are the silicone ear tips inside the case?', answer: 'red' },
      { key: 'scratch', prompt: 'Describe the small mark on the top lid of the case.', answer: 'diagonal scratch' },
      { key: 'engraving', prompt: 'What short word or nickname is engraved near the hinge?', answer: 'nova' },
    ],
  },
];

/** 1-Click Auto-Fill Sample Lost Case for zero-friction Judge testing. */
export const SAMPLE_LOST_CASE: Omit<ItemSubmission, 'timestamp'> = {
  reportType: 'LOST',
  title: 'Lost Smartphone in Navy Case',
  description: 'Left my navy smartphone with a sunset wallpaper on the second floor of Central Library near the printers. Has a MagSafe case.',
  category: 'smartphone',
  colorTags: ['navy', 'blue', 'black'],
  coordinates: {
    lat: 37.4271,
    lng: -122.1701,
    label: 'Central Library 2nd Floor',
  },
  alternateContactEmail: 'friend-laptop@campus.edu',
};
