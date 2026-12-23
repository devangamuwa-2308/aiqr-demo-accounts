/* The ten demo businesses. Usernames and passwords are the public demo logins only.
   Never add a real client's login here: everyone who opens the page can read this file. */
const BUSINESSES = [
  { id: "yvr", name: "YVR Cafe", kind: "Cafe", user: "vishal", pass: "vishal@123", scan: "AIQR-YVRCAF-865644",
    billLabel: "Bill", bill: [120, 900], rewards: ["Free cold coffee", "10% off next visit", "Free cookie"] },
  { id: "cake", name: "Cake World", kind: "Bakery", user: "cake", pass: "cake123", scan: "AIQR-CAKEWO-478750",
    billLabel: "Bill", bill: [180, 1600], rewards: ["Free pastry", "₹100 off a 1 kg cake", "Free candles"] },
  { id: "wagh", name: "Wagh Supermarket", kind: "Supermarket", user: "wagh", pass: "wagh123", scan: "AIQR-WAGHSU-606944",
    billLabel: "Bill", bill: [250, 3200], rewards: ["₹50 off next bill", "Free shopping bag", "5% off groceries"] },
  { id: "starbeauty", name: "Star Beauty Salon", kind: "Beauty salon", user: "starbeautysalon", pass: "client123", scan: "AIQR-STARBE-341949",
    billLabel: "Bill", bill: [350, 4200], rewards: ["Free eyebrow shaping", "15% off a facial", "Free hair wash"] },
  { id: "chandani", name: "Chandani Fashion Collection", kind: "Fashion store", user: "chandanicollection", pass: "client123", scan: "AIQR-CHANDA-520171",
    billLabel: "Bill", bill: [600, 5200], rewards: ["10% off sarees", "Free dupatta", "₹200 off next visit"] },
  { id: "patel", name: "Patel Jewellers", kind: "Jewellery", user: "patel", pass: "patel@123", scan: "AIQR-PATELJ-207432",
    billLabel: "Bill", bill: [4500, 68000], rewards: ["Free jewellery cleaning", "10% off making charges", "Free gift box"] },
  { id: "aryan", name: "Aryan Institute", kind: "Coaching institute", user: "coaching", pass: "coaching@123", scan: "AIQR-ARYANI-052552",
    billLabel: "Fees paid", bill: [1000, 12000], rewards: ["Free demo class", "Free study notes", "5% off course fees"] },
  { id: "ayurvedic", name: "Ayurvedic Health Clinics", kind: "Health clinic", user: "patil", pass: "patil123", scan: "AIQR-AYURVE-300392",
    billLabel: "Bill", bill: [300, 2800], rewards: ["Free follow-up visit", "10% off therapy", "Free herbal tea"] },
  { id: "drivenn", name: "Drivenn Car Washing", kind: "Car wash", user: "drivenncarwashing", pass: "client123", scan: "AIQR-DRIVEN-223227",
    billLabel: "Bill", bill: [299, 2499], rewards: ["Free tyre polish", "₹100 off interior clean", "Free air freshener"] },
  { id: "shah", name: "Shah Real Estate", kind: "Real estate", user: "shah", pass: "shah123", scan: "AIQR-SHAHRE-164291",
    billLabel: "Token paid", bill: [5000, 51000], rewards: ["Free site visit pickup", "Free home loan advice", "Free legal check"] }
];

const SCAN_BASE = "https://aiqr-studio.vercel.app/s/";
const CHANNELS = ["WhatsApp", "Google reviews", "Instagram", "Maps", "Contact form"];
const NAMES = ["Aarti", "Rohan", "Sneha", "Imran", "Pooja", "Kunal", "Meera", "Sagar", "Farah", "Nikhil", "Divya",
  "Omkar", "Ritu", "Joseph", "Tanvi", "Harsh", "Swati", "Yash", "Neha", "Amit"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* Made-up activity for one business. It is seeded by the id, so it is the same on every visit,
   and every figure on the dashboard is added up from these visits. */
function sampleFor(b) {
  let s = [...b.id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const rand = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = list => list[Math.floor(rand() * list.length)];
  const names = NAMES.map(n => [rand(), n]).sort((a, z) => a[0] - z[0]).map(x => x[1]);
  const [low, high] = b.bill;
  const visits = Array.from({ length: 10 + Math.floor(rand() * 5) }, (_, i) => {
    const bill = Math.round((low + (high - low) * rand() ** 2) / 10) * 10;
    const spin = rand() < 0.6;
    return { name: names[i] + " " + pick([..."BDGJKMPRSTV"]) + ".", phone: "9•••• ••" + (100 + Math.floor(rand() * 900)),
      minute: 600 + Math.floor(rand() * 640), bill, offer: Math.floor(bill / 100), spin: spin ? pick([10, 20, 50]) : 0,
      reward: spin ? pick(b.rewards) : "", from: CHANNELS[Math.floor(rand() ** 1.6 * CHANNELS.length)],
      total: 1 + Math.floor(rand() ** 2 * 9) };
  }).sort((a, z) => z.minute - a.minute);
  const week = [...Array.from({ length: 6 }, () => 6 + Math.floor(rand() * 9)), visits.length];
  return { visits, week };
}
