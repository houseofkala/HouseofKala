// =========================================
// HOUSE OF KĀLA — INVENTORY & STOREFRONT SCRIPT
// =========================================
const INVENTORY_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTb8RS-WKKUcKK3c2dEKeqzbZu0uNGv-3dF0WBIgPHwvyujYVtDyY6a1UdajhV8IhzFhr-R9KoVxeu-/pub?gid=246360064&single=true&output=csv";
const STRAPS_REFERENCE_IMAGE = "./images/straps.jpeg";
const INVENTORY_CACHE_KEY = "house_of_kala_inventory_csv_v2";
const INVENTORY_CACHE_TTL_MS = 5 * 60 * 1000;
const INVENTORY_FETCH_TIMEOUT_MS = 4500;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeImageUrl(url) {
  const raw = String(url ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("./") || raw.startsWith("/") || raw.startsWith("https://") || raw.startsWith("http://")) {
    return raw;
  }
  return "";
}

const watches = [
  {
    id: 1,
    brand: "Citizen",
    name: "Citizen Elegance Triple Calendar",
    hoverBio: "You run every week by the numbers, keeping day, date, and month locked in with razor sharp poise.",
    year: "1980s - 1990s",
    movement: "Quartz",
    condition: "Mint",
    soldOut: false,
    stock: 1,
    bracelet: "Dark Brown Alligator/Croc Embossed Leather",
    caseSize: "35mm Stainless Steel",
    caliber: "Citizen 6355 Quartz",
    priceInr: 25000,
    priceUsd: 250,
    description:
      "Vintage Citizen Elegance Triple Calendar featuring day, date, and month indicators, a refined 35mm stainless steel case, and a dark brown embossed leather strap.",
    images: [
      "./images/citizen/1.jpeg",
      "./images/citizen/2.jpeg",
      "./images/citizen/3.jpeg",
      "./images/citizen/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 2,
    brand: "HMT",
    name: "HMT Janata",
    hoverBio: "Built for the quiet purist who values honest craft over hype, with a morning wind that anchors your whole day.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Mustard Suede Strap",
    caseSize: "35–36 mm Polished Stainless Steel",
    caliber: "HMT Caliber 0231 (17 Jewels, Citizen 0201 Architecture)",
    priceInr: 3500,
    priceUsd: 45,
    description:
      "Classic Indian horology featuring a silver radial sunburst dial, red-tipped central sweeping seconds hand, 17-jewel hand-wound mechanical movement, and a warm mustard-tan suede strap. Refurbished, inspected, and ready for the wrist.",
    images: [
      "./images/HMT Janata/1.jpeg",
      "./images/HMT Janata/2.jpeg",
      "./images/HMT Janata/3.jpeg",
      "./images/HMT Janata/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 3,
    brand: "Hoga",
    name: "Hoga Automatic Jump Hour",
    hoverBio: "Rule breakers drawn to seventies space age grit will claim these direct read hours that refuse to blend in.",
    year: "1970s",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Integrated Stainless Steel Link Bracelet",
    caseSize: "Hooded Space-Age Rectangular Case",
    caliber: "Swiss 17-Jewel Automatic Direct-Read",
    priceInr: 0,
    priceUsd: 0,
    description:
      "1970s Swiss space-age direct-read jump hour automatic featuring rotating hour, minute, and seconds discs behind a cobalt blue metallic dial plate with a vibrant orange-red center pointer and integrated link bracelet.",
    images: [
      "./images/hoga auto/1.jpeg",
      "./images/hoga auto/2.jpeg",
      "./images/hoga auto/3.jpeg",
      "./images/hoga auto/4.jpeg",
      "./images/hoga auto/5.jpeg"
    ]
  },
  {
    id: 4,
    brand: "Orient",
    name: "Orient Crystal 21 Jewels (Lime TV Dial)",
    hoverBio: "If you bring electric lime swagger into a room and make it look effortless, this seventies icon already knows your name.",
    year: "1970s",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Multi-Row Brick-Link Stainless Steel Bracelet",
    caseSize: "Stainless Steel TV-Case (Ref. OS469C033)",
    caliber: "Orient Cal. 46941 / 46943 (21 Jewels, Quick-Set Pusher)",
    priceInr: 0,
    priceUsd: 0,
    description:
      "Vibrant 1970s Japanese cult classic featuring a textured metallic lime-green TV dial, jewel-set hour markers, applied gold Orient crest, bilingual English/Arabic day-date window, and quick-set day pusher at 2 o'clock.",
    images: [
      "./images/orient green/1.jpeg",
      "./images/orient green/2.jpeg",
      "./images/orient green/3.jpeg",
      "./images/orient green/4.jpeg",
      "./images/orient green/5.jpeg",
      "./images/orient green/6.jpeg"
    ]
  },
  {
    id: 5,
    brand: "Orient",
    name: "Orient Tri-Star Crystal (Espresso TV Dial)",
    hoverBio: "Smooth operators who pair rich espresso tones with late night confidence find their exact match here.",
    year: "1970s",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Vintage Multi-Link Stainless Steel Bracelet",
    caseSize: "Stainless Steel Tonneau TV-Case (Ref. OS469C957)",
    caliber: "Orient Cal. 46941 / 46943 (21 Jewels, Quick-Set Pusher)",
    priceInr: 0,
    priceUsd: 0,
    description:
      "Two-tone espresso and chocolate brown TV-style dial featuring a circular sunburst center chapter, gold-trimmed inner bezel ring, applied Tri-Star emblem, day-date window, and sculpted tonneau steel case.",
    images: [
      "./images/orient maroon/1.jpeg",
      "./images/orient maroon/2.jpeg",
      "./images/orient maroon/3.jpeg",
      "./images/orient maroon/4.jpeg",
      "./images/orient maroon/5.jpeg"
    ]
  },
  {
    id: 6,
    brand: "Favre-Leuba",
    name: "Favre-Leuba Genève Duomatic",
    hoverBio: "Grounded realists who respect Swiss heritage, rust warm character, and zero nonsense substance belong on this dial.",
    year: "1970s",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "18mm Dark Brown Stitched Genuine Leather Strap",
    caseSize: "Stainless Steel Cushion Case (Ref. 59933 RM)",
    caliber: "Swiss Favre-Leuba Duomatic Automatic",
    priceInr: 0,
    priceUsd: 0,
    description:
      "1970s Swiss dress-sport classic featuring a textured matte terracotta-rust dial, applied gold baton indices, iconic hourglass emblem, framed day-date window, gold-tone fluted crown, and stitched brown leather strap.",
    images: [
      "./images/favreluba red/1.jpeg",
      "./images/favreluba red/2.jpeg",
      "./images/favreluba red/3.jpeg",
      "./images/favreluba red/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 7,
    brand: "HMT",
    name: "HMT Gandaberunda (Kannada Dial)",
    hoverBio: "Kannada numerals and an exhibition back call out the proud cultural collector who wears heritage nobody else matches.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Deep Indigo Stitched Genuine Leather Strap",
    caseSize: "Polished Stainless Steel (Exhibition Caseback)",
    caliber: "HMT 17-Jewel Manual Wind Mechanical",
    priceInr: 0,
    priceUsd: 0,
    description:
      "Culturally rich Indian mechanical timepiece featuring a cream dial with Kannada script numerals, blue Gandaberunda emblem, blued steel hands, deep indigo leather strap, and an exhibition caseback revealing the 17-jewel hand-wound movement.",
    images: [
      "./images/hmt gande/1.jpeg",
      "./images/hmt gande/2.jpeg",
      "./images/hmt gande/3.jpeg",
      "./images/hmt gande/4.jpeg",
      "./images/hmt gande/5.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 8,
    brand: "HMT",
    name: "HMT Kohinoor (Dark Dial)",
    hoverBio: "Understated heavy hitters wear a dark, razor clean dial that commands respect without ever shouting.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Black Strap",
    caseSize: "Cushion Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 8000,
    priceUsd: 95,
    description:
      "Vintage HMT Kohinoor manual-wind timepiece featuring a dark dial, applied baton indices, and black strap.",
    images: [
      "./images/hmt kohinoor black/1.jpeg",
      "./images/hmt kohinoor black/2.jpeg",
      "./images/hmt kohinoor black/3.jpeg",
      "./images/hmt kohinoor black/4.jpeg",
      "./images/hmt kohinoor black/5.jpeg",
      "./images/hmt kohinoor black/6.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 9,
    brand: "HMT",
    name: "HMT Janata Deva",
    hoverBio: "A calm mind in a loud world feels right at home with warm ivory simplicity on the wrist.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Black Woven Strap",
    caseSize: "Round Dress Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 5000,
    priceUsd: 60,
    description:
      "Vintage HMT Janata manual-wind dress watch with a cream/off-white dial and black woven strap.",
    images: [
      "./images/hmt janata deva/1.jpeg",
      "./images/hmt janata deva/2.jpeg",
      "./images/hmt janata deva/3.jpeg",
      "./images/hmt janata deva/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 10,
    brand: "HMT",
    name: "HMT Vijay (Black Crosshair Dial)",
    hoverBio: "Decisive closers who zero in on what matters find crosshair precision on a midnight dial.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Black Strap",
    caseSize: "Cushion Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 9000,
    priceUsd: 110,
    description:
      "Vintage HMT Vijay manual-wind watch featuring a black crosshair dial and black strap.",
    images: [
      "./images/hmt vijay black/1.jpeg",
      "./images/hmt vijay black/2.jpeg",
      "./images/hmt vijay black/3.jpeg",
      "./images/hmt vijay black/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 11,
    brand: "HMT",
    name: "HMT Chethan",
    hoverBio: "Champagne patina and croc leather speak directly to anyone who loves lived in stories over brand new shine.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Brown Croc-Embossed Leather Strap",
    caseSize: "Cushion/Barrel Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 7000,
    priceUsd: 85,
    description:
      "Vintage HMT Chethan manual-wind watch featuring a champagne-gold dial with natural patina on a brown croc-embossed strap.",
    images: [
      "./images/hmt chetan/1.jpeg",
      "./images/hmt chetan/2.jpeg",
      "./images/hmt chetan/3.jpeg",
      "./images/hmt chetan/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 12,
    brand: "HMT",
    name: "HMT Vijay Original (Silver Dial)",
    hoverBio: "Silver on steel never misses for the sharp dresser whose clean lines lift an entire outfit.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Black Strap",
    caseSize: "Cushion Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 12000,
    priceUsd: 145,
    description:
      "Vintage HMT Vijay manual-wind watch featuring a silver/two-tone brushed dial and black strap.",
    images: [
      "./images/hmt vijay silver/1.jpeg",
      "./images/hmt vijay silver/2.jpeg",
      "./images/hmt vijay silver/3.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 13,
    brand: "Henri Sandoz & Fils",
    name: "Henri Sandoz & Fils",
    hoverBio: "Old soul aesthetes drawn to quiet Swiss pedigree will feel right at home in this aged cream warmth.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Black Strap",
    caseSize: "Round Stainless Steel Case",
    caliber: "17 Jewels Shock Proof Manual Wind",
    priceInr: 12000,
    priceUsd: 145,
    description:
      "Vintage Henri Sandoz & Fils 17-jewel manual-wind timepiece with an aged cream dial, signed caseback, and black strap.",
    images: [
      "./images/henrysf/1.jpeg",
      "./images/henrysf/2.jpeg",
      "./images/henrysf/3.jpeg",
      "./images/henrysf/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 14,
    brand: "HMT",
    name: "HMT Kohinoor Gold",
    hoverBio: "Golden hour optimists who back warm champagne metal and amber leather with unapologetic style belong here.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Amber Strap",
    caseSize: "Cushion Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 5000,
    priceUsd: 60,
    description:
      "Vintage HMT Kohinoor manual-wind timepiece featuring a brushed gold/champagne dial paired with an amber strap.",
    images: [
      "./images/hmt kohinoor gold/1.jpeg",
      "./images/hmt kohinoor gold/2.jpeg",
      "./images/hmt kohinoor gold/3.jpeg",
      "./images/hmt kohinoor gold/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 15,
    brand: "HMT",
    name: "HMT Ashok",
    hoverBio: "Crisp silver champagne poise with a lively red seconds hand made for the subtle spark plug in the room.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Black Strap",
    caseSize: "Cushion Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 12000,
    priceUsd: 145,
    description:
      "Vintage HMT Ashok manual-wind watch with a fine brushed champagne/silver dial, red seconds hand, and black strap.",
    images: [
      "./images/hmt ashok/1.jpeg",
      "./images/hmt ashok/2.jpeg",
      "./images/hmt ashok/3.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 16,
    brand: "HMT",
    name: "HMT Chanakya",
    hoverBio: "Tactical thinkers who read every angle first will spot themselves in this dark TV dial and gilded edge.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Brown Leather Strap",
    caseSize: "Cushion/TV Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 5000,
    priceUsd: 60,
    description:
      "Vintage HMT Chanakya manual-wind timepiece featuring a TV-framed dark dial with gold outer track and brown leather strap.",
    images: [
      "./images/hmt chanakya/1.jpeg",
      "./images/hmt chanakya/2.jpeg",
      "./images/hmt chanakya/3.jpeg",
      "./images/hmt chanakya/4.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 17,
    brand: "Enicar",
    name: "Enicar Automatic Day-Date (Bronze Dial)",
    hoverBio: "Sun bronzed patina, dolphin caseback lore, and built to endure bite call out the tough minded adventurer.",
    year: "Vintage",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Stainless Steel Link Bracelet",
    caseSize: "Cushion Steel Case (Dolphin & Saturn Caseback)",
    caliber: "Enicar Automatic (Incabloc, T Swiss Made T)",
    priceInr: 15000,
    priceUsd: 180,
    description:
      "Enicar automatic day-date watch with a warm bronze-patina dial, faceted baton markers, Saturn emblem near 12 o'clock, split MON / 26 day-date windows near 3 o'clock, steel link bracelet, and engraved dolphin + Saturn caseback.",
    images: [
      "./images/enicar/1.jpeg",
      "./images/enicar/2.jpeg",
      "./images/enicar/3.jpeg",
      "./images/enicar/4.jpeg"
    ]
  },
  {
    id: 18,
    brand: "HMT",
    name: "HMT Kohinoor 17 Jewels (Crimson Sunburst Dial)",
    hoverBio: "Deep crimson sunburst light belongs on the main character who owns every room they walk into.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Interlocking Steel Link Bracelet",
    caseSize: "Cushion Case",
    caliber: "HMT 17 Jewels Para Shock (Made in India 0231)",
    priceInr: 4000,
    priceUsd: 50,
    description:
      "HMT Kohinoor 17-jewel manual-wind watch featuring a deep crimson/burgundy sunburst dial, silver baton indices with yellow-green lume dots, and interlocking steel link bracelet.",
    images: [
      "./images/hmt kohinoor red/1.jpeg",
      "./images/hmt kohinoor red/2.jpeg",
      "./images/hmt kohinoor red/3.jpeg",
      "./images/hmt kohinoor red/4.jpeg"
    ]
  },
  {
    id: 19,
    brand: "HMT",
    name: "HMT Kohinoor 17 Jewels (Forest Green Sunburst Dial)",
    hoverBio: "Wild card taste makers setting their own pace will lock onto deep forest green and steel links.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Multi-Row Steel Link Bracelet",
    caseSize: "Cushion Case",
    caliber: "HMT 17 Jewels Para Shock (Made in India 0231)",
    priceInr: 4000,
    priceUsd: 50,
    description:
      "HMT Kohinoor 17-jewel manual-wind watch featuring a dark forest-green sunburst dial, silver baton indices with yellow-green lume dots, and multi-row steel link bracelet.",
    images: [
      "./images/hmt kohinoor green/1.jpeg",
      "./images/hmt kohinoor green/2.jpeg",
      "./images/hmt kohinoor green/3.jpeg",
      "./images/hmt kohinoor green/4.jpeg"
    ]
  },
  {
    id: 20,
    brand: "HMT",
    name: "HMT Gold-Tone Dress Watch (Black Dial)",
    hoverBio: "Nocturnal minimalists will love gold tone warmth meeting a dark dial with quiet, sharp restraint.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Black Fabric/Webbing Strap",
    caseSize: "Round Gold-Tone Case",
    caliber: "HMT Shock Jewels Manual Wind",
    priceInr: 8000,
    priceUsd: 95,
    description:
      "Gold-tone round dress watch featuring a dark dial with gold-tone dot markers and Roman numerals (XI, XII), applied HMT emblem, gold-tone hands, and textured black fabric/webbing strap.",
    images: [
      "./images/hmt gold black/1.jpeg",
      "./images/hmt gold black/2.jpeg",
      "./images/hmt gold black/3.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 21,
    brand: "HMT",
    name: "HMT Pilot",
    hoverBio: "Restless travelers chasing open horizons find clean cockpit legibility built for life in motion.",
    year: "Vintage",
    movement: "Manual Wind",
    condition: "Refurbished",
    soldOut: false,
    stock: 1,
    bracelet: "Strap",
    caseSize: "Standard Vintage Case",
    caliber: "HMT Manual Wind (17 Jewels)",
    priceInr: 4000,
    priceUsd: 50,
    description:
      "Vintage HMT Pilot manual-wind timepiece.",
    images: [
      "./images/hmt pilot/1.jpeg",
      "./images/hmt pilot/2.jpeg",
      "./images/hmt pilot/3.jpeg",
      "./images/straps.jpeg"
    ]
  },
  {
    id: 22,
    brand: "Seiko",
    name: "Seiko 5 Automatic 21 Jewels (Gold TV Dial)",
    hoverBio: "Everyday workhorses with golden taste get brushed steel and warm vertical stripes that never clock out.",
    year: "1970s - 1980s",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Integrated Stainless Steel Link Bracelet",
    caseSize: "Brushed Stainless Steel TV Case (Cal. 6319-501L)",
    caliber: "Seiko Cal. 6319 Automatic (21 Jewels, Day-Date)",
    priceInr: 0,
    priceUsd: 0,
    description:
      "Vintage Seiko 5 21-jewel automatic featuring a warm honey-gold vertical-striped dial, applied gold indices, framed day-date window, brushed tonneau TV-style stainless steel case, and matching integrated steel bracelet.",
    images: [
      "./images/seiko gold/1.jpg",
      "./images/seiko gold/2.jpg",
      "./images/seiko gold/3.jpg",
      "./images/seiko gold/4.jpg"
    ]
  },
  {
    id: 23,
    brand: "Orient",
    name: "Orient Automatic 21 Jewels (Faceted Gold Dial)",
    hoverBio: "Unapologetic showstoppers claim faceted gold light and angular links made to catch every eye.",
    year: "1970s - 1980s",
    movement: "Automatic",
    condition: "Patina",
    soldOut: false,
    stock: 1,
    bracelet: "Two-Tone Stainless Steel & Gold-Tone Link Bracelet",
    caseSize: "Faceted Two-Tone Tonneau Steel Case",
    caliber: "Orient Automatic (21 Jewels, Quick-Set Day Pusher)",
    priceInr: 0,
    priceUsd: 0,
    description:
      "Vintage Orient 21-jewel automatic timepiece showcasing a faceted geometric champagne-gold dial, applied Orient crest, day-date window with quick-set pusher at 2 o'clock, angular two-tone case, and matching two-tone link bracelet.",
    images: [
      "./images/orient gold/1.jpg",
      "./images/orient gold/2.jpg",
      "./images/orient gold/3.jpg",
      "./images/orient gold/4.jpg"
    ]
  }
];

// =========================================
// STATE & DOM REFERENCES
// =========================================
let selectedBrand = "all";
let activeWatch = null;
let activeImageIndex = 0;
let isSlideZoomed = false;
let selectedModalStrapId = "pictured-strap";
let addToCartResetTimer = null;
let modalLockDepth = 0;
let savedScrollYBeforeModalLock = 0;
const cardElementsById = new Map();
let emptyStateEl = null;

function acquireModalScrollLock() {
  if (modalLockDepth === 0) {
    savedScrollYBeforeModalLock = window.scrollY || 0;
    document.body.style.overflow = "hidden";
  }
  modalLockDepth += 1;
}

function releaseModalScrollLock() {
  if (modalLockDepth > 0) {
    modalLockDepth -= 1;
  }
  if (modalLockDepth === 0) {
    document.body.style.overflow = "";
    if (savedScrollYBeforeModalLock > 0) {
      window.scrollTo(0, savedScrollYBeforeModalLock);
      savedScrollYBeforeModalLock = 0;
    }
  }
}

function getHeaderDomRefs() {
  return {
    siteHeader: document.getElementById("siteHeader"),
    watchmakersTrigger: document.getElementById("watchmakersTrigger"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    menuBackdrop: document.getElementById("menuBackdrop")
  };
}

const el = {
  siteHeader: document.getElementById("siteHeader"),
  watchmakersTrigger: document.getElementById("watchmakersTrigger"),
  mobileMenuBtn: document.getElementById("mobileMenuBtn"),
  menuBackdrop: document.getElementById("menuBackdrop"),
  watchGrid: document.getElementById("watchGrid"),
  catalogHeading: document.getElementById("catalogHeading"),
  itemCount: document.getElementById("itemCount"),
  activeBrandBadge: document.getElementById("activeBrandBadge"),
  badgeText: document.getElementById("badgeText"),
  modalBackdrop: document.getElementById("productModalBackdrop"),
  modalCard: document.querySelector(".product-modal-card"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  galleryScrollerWrap: document.querySelector(".gallery-scroller-wrap"),
  photoTrack: document.getElementById("modalPhotoTrack"),
  prevImgBtn: document.getElementById("prevImgBtn"),
  nextImgBtn: document.getElementById("nextImgBtn"),
  toggleZoomBtn: document.getElementById("toggleZoomBtn"),
  zoomBtnIcon: document.getElementById("zoomBtnIcon"),
  galleryDots: document.getElementById("galleryDots"),
  modalEyebrow: document.getElementById("modalEyebrow"),
  modalTitle: document.getElementById("modalTitle"),
  modalPrice: document.getElementById("modalPrice"),
  modalDescription: document.getElementById("modalDescription"),
  modalSpecsList: document.getElementById("modalSpecsList"),
  modalStrapSection: document.getElementById("modalStrapSection"),
  modalStrapSelect: document.getElementById("modalStrapSelect"),
  modalStrapNote: document.getElementById("modalStrapNote"),
  modalAddToCartBtn: document.getElementById("modalAddToCartBtn"),
  modalViewCartLink: document.getElementById("modalViewCartLink")
};

// =========================================
// PRICING, GALLERY & SOLD-OUT HELPERS
// =========================================
function isInquiryOnly(watch) {
  return Boolean(watch) && (Number(watch.priceInr) || 0) <= 0 && (Number(watch.priceUsd) || 0) <= 0;
}

function getActiveCurrency() {
  return typeof getHouseOfKalaCurrency === "function" ? getHouseOfKalaCurrency() : "INR";
}

function formatPriceText(inr, usd) {
  const currency = getActiveCurrency();
  if (typeof formatSingleCurrency === "function") {
    return formatSingleCurrency(inr, usd, currency);
  }
  return currency === "USD"
    ? `$${Number(usd || 0).toLocaleString("en-US")}`
    : `₹${Number(inr || 0).toLocaleString("en-IN")}`;
}

function formatWatchPrice(watch) {
  if (isInquiryOnly(watch)) return "Price on Inquiry";
  return formatPriceText(watch.priceInr, watch.priceUsd);
}

function hasSteelBracelet(watch) {
  if (typeof watchHasSteelBracelet === "function") return watchHasSteelBracelet(watch);
  const strap = ((watch && watch.bracelet) || "").toLowerCase();
  return strap.includes("steel") || strap.includes("link bracelet");
}

function getGalleryImages(watch) {
  const imgs = Array.isArray(watch && watch.images)
    ? watch.images.map(sanitizeImageUrl).filter(Boolean)
    : [];
  if (!hasSteelBracelet(watch) && !imgs.includes(STRAPS_REFERENCE_IMAGE)) {
    imgs.push(STRAPS_REFERENCE_IMAGE);
  }
  return imgs;
}

function isSoldOut(watch) {
  if (!watch) return true;
  const stock = typeof watch.stock === "number" ? watch.stock : 1;
  return Boolean(watch.soldOut) || stock <= 0;
}

function isInCart(watchId) {
  return typeof isWatchInCart === "function" ? isWatchInCart(watchId) : false;
}

// =========================================
// CURATED DISPLAY ORDER (AUTO-INTERLEAVED) & COLLECTION TAGS
// =========================================
const SIGNATURE_LEAD_IDS = [22, 7, 17, 3, 23, 18];
let selectedCollection = "all";
let availableOnly = false;

function getWatchCollections(watch) {
  const tags = new Set();
  const brand = (watch.brand || "").toLowerCase();
  const text = `${watch.name} ${watch.caseSize} ${watch.description}`.toLowerCase();

  if (brand === "hmt") tags.add("indian-icons");
  if (["favre-leuba", "enicar", "henri sandoz & fils", "hoga"].includes(brand)) tags.add("swiss-vintage");
  if (["seiko", "orient", "citizen"].includes(brand)) tags.add("japanese-classics");
  if (text.includes("tv") || text.includes("jump hour") || text.includes("space-age") || text.includes("chanakya")) {
    tags.add("tv-space-age");
  }
  if (text.includes("sunburst") || text.includes("dress") || text.includes("janata") || text.includes("kohinoor")) {
    tags.add("sunburst-dress");
  }
  return tags;
}

function sortByFeaturedCurated(watchList) {
  const available = watchList.filter((w) => !isSoldOut(w));
  const archived = watchList.filter((w) => isSoldOut(w));

  const lead = [];
  const usedIds = new Set();
  SIGNATURE_LEAD_IDS.forEach((id) => {
    const match = available.find((w) => Number(w.id) === id);
    if (match) {
      lead.push(match);
      usedIds.add(match.id);
    }
  });

  const buckets = new Map();
  available.forEach((w) => {
    if (usedIds.has(w.id)) return;
    if (!buckets.has(w.brand)) buckets.set(w.brand, []);
    buckets.get(w.brand).push(w);
  });

  const interleaved = [];
  let added = true;
  while (added) {
    added = false;
    buckets.forEach((list) => {
      if (list.length) {
        interleaved.push(list.shift());
        added = true;
      }
    });
  }

  return [...lead, ...interleaved, ...archived];
}

function filterByCollection(collection) {
  selectedCollection =
    collection !== "all" && selectedCollection === collection ? "all" : collection;
  document.querySelectorAll("#quickCollectionBar .quick-brand-pill[data-collection]").forEach((pill) => {
    pill.classList.toggle("is-active", pill.dataset.collection === selectedCollection);
  });
  applyFilters();
}

function toggleAvailableOnly() {
  availableOnly = !availableOnly;
  const btn = document.getElementById("availableOnlyToggle");
  if (btn) {
    btn.classList.toggle("is-active", availableOnly);
    btn.setAttribute("aria-pressed", String(availableOnly));
  }
  applyFilters();
}

// =========================================
// GOOGLE SHEET CSV SYNC (WITH SESSION CACHE)
// =========================================
function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (quoted && ch === '"' && next === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      quoted = !quoted;
    } else if (!quoted && ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (!quoted && (ch === "\n" || ch === "\r")) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell || row.length) {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
  }
  return rows;
}

function applySheetRowsToWatches(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return false;
  const headers = rows[0].map((h) => h.toLowerCase());
  const idx = {
    id: headers.indexOf("id"),
    stock: headers.indexOf("stock"),
    soldout: headers.indexOf("soldout"),
    priceinr: headers.indexOf("priceinr"),
    priceusd: headers.indexOf("priceusd")
  };

  if (idx.id === -1) return false;

  let changed = false;
  rows.slice(1).forEach((r) => {
    const watch = watches.find((w) => Number(w.id) === Number(r[idx.id]));
    if (!watch) return;

    if (idx.stock > -1 && r[idx.stock] !== "" && !Number.isNaN(Number(r[idx.stock]))) {
      const nextStock = Math.max(0, Number(r[idx.stock]));
      if (watch.stock !== nextStock) {
        watch.stock = nextStock;
        changed = true;
      }
    }
    if (idx.soldout > -1 && r[idx.soldout] !== "") {
      const flag = r[idx.soldout].toLowerCase();
      const nextSoldOut = flag === "true" || flag === "1" || flag === "yes";
      if (watch.soldOut !== nextSoldOut) {
        watch.soldOut = nextSoldOut;
        changed = true;
      }
    }
    if (typeof watch.stock === "number" && watch.stock <= 0 && !watch.soldOut) {
      watch.soldOut = true;
      changed = true;
    }
    if (idx.priceinr > -1 && r[idx.priceinr] !== "" && !Number.isNaN(Number(r[idx.priceinr]))) {
      const nextInr = Number(r[idx.priceinr]);
      if (watch.priceInr !== nextInr) {
        watch.priceInr = nextInr;
        changed = true;
      }
    }
    if (idx.priceusd > -1 && r[idx.priceusd] !== "" && !Number.isNaN(Number(r[idx.priceusd]))) {
      const nextUsd = Number(r[idx.priceusd]);
      if (watch.priceUsd !== nextUsd) {
        watch.priceUsd = nextUsd;
        changed = true;
      }
    }
  });

  return changed;
}

async function syncInventorySheet() {
  if (!INVENTORY_SHEET_CSV_URL) return;

  try {
    const cachedRaw = sessionStorage.getItem(INVENTORY_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached && Array.isArray(cached.rows) && Date.now() - cached.savedAt < INVENTORY_CACHE_TTL_MS) {
        if (applySheetRowsToWatches(cached.rows)) {
          refreshCatalogCardsState();
          applyFilters();
          window.dispatchEvent(new CustomEvent("hok:inventorysync"));
        }
        return;
      }
    }
  } catch (_) {}

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), INVENTORY_FETCH_TIMEOUT_MS)
    : null;

  try {
    const res = await fetch(INVENTORY_SHEET_CSV_URL, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return;
    const rows = parseCsvRows(await res.text());
    if (rows.length < 2) return;

    try {
      sessionStorage.setItem(
        INVENTORY_CACHE_KEY,
        JSON.stringify({ savedAt: Date.now(), rows })
      );
    } catch (_) {}

    if (applySheetRowsToWatches(rows)) {
      refreshCatalogCardsState();
      applyFilters();
      window.dispatchEvent(new CustomEvent("hok:inventorysync"));
    }
  } catch (_) {} finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

// =========================================
// NAVIGATION & BRAND MENU
// =========================================
function syncMobileMenuScrollLock(isOpen) {
  const shouldLock = Boolean(isOpen) && window.innerWidth <= 860;
  document.documentElement.classList.toggle("mobile-menu-locked", shouldLock);
  document.body.classList.toggle("mobile-menu-locked", shouldLock);
}

function setMenuOpen(open) {
  const { siteHeader, watchmakersTrigger, mobileMenuBtn, menuBackdrop } = getHeaderDomRefs();
  if (!siteHeader || !menuBackdrop) return;
  const isOpen = Boolean(open);
  siteHeader.classList.toggle("menu-open", isOpen);
  menuBackdrop.classList.toggle("active", isOpen);
  if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  const triggerBtn = watchmakersTrigger && watchmakersTrigger.querySelector("button");
  if (triggerBtn) triggerBtn.setAttribute("aria-expanded", String(isOpen));
  syncMobileMenuScrollLock(isOpen);
}

window.openMenu = () => setMenuOpen(true);
window.closeMenu = () => setMenuOpen(false);

(function bindHeaderEvents() {
  const { watchmakersTrigger, mobileMenuBtn, menuBackdrop } = getHeaderDomRefs();

  if (watchmakersTrigger && !watchmakersTrigger.dataset.bound) {
    watchmakersTrigger.dataset.bound = "true";
    watchmakersTrigger.addEventListener("mouseenter", () => {
      if (window.innerWidth > 860) setMenuOpen(true);
    });
    watchmakersTrigger.addEventListener("click", () => {
      const hdr = document.getElementById("siteHeader");
      setMenuOpen(hdr ? !hdr.classList.contains("menu-open") : true);
    });
  }

  document.querySelectorAll(".main-nav .nav-item:not(#watchmakersTrigger), .brand-logo").forEach((item) => {
    if (item.dataset.hoverBound) return;
    item.dataset.hoverBound = "true";
    item.addEventListener("mouseenter", () => {
      if (window.innerWidth > 860) setMenuOpen(false);
    });
  });

  if (!document.documentElement.dataset.menuMouseOutBound) {
    document.documentElement.dataset.menuMouseOutBound = "true";
    document.addEventListener("mouseover", (e) => {
      const hdr = document.getElementById("siteHeader");
      if (window.innerWidth > 860 && hdr && hdr.classList.contains("menu-open") && !e.target.closest(".site-header")) {
        setMenuOpen(false);
      }
    });
  }

  if (mobileMenuBtn && !mobileMenuBtn.dataset.bound) {
    mobileMenuBtn.dataset.bound = "true";
    mobileMenuBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const hdr = document.getElementById("siteHeader");
      setMenuOpen(hdr ? !hdr.classList.contains("menu-open") : true);
    });
  }

  if (menuBackdrop && !menuBackdrop.dataset.bound) {
    menuBackdrop.dataset.bound = "true";
    menuBackdrop.addEventListener("click", () => setMenuOpen(false));
  }

  if (!document.documentElement.dataset.menuEscBound) {
    document.documentElement.dataset.menuEscBound = "true";
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const hdr = document.getElementById("siteHeader");
        if (hdr && hdr.classList.contains("menu-open")) setMenuOpen(false);
      }
    });
  }
})();

// =========================================
// FILTERING, SORTING & PERSISTENT DOM CATALOG
// =========================================
function updateBrandHeader() {
  const filtered = selectedBrand !== "all";
  if (el.activeBrandBadge && el.badgeText) {
    el.activeBrandBadge.style.display = filtered ? "inline-flex" : "none";
    if (filtered) el.badgeText.textContent = selectedBrand;
  }
  if (el.catalogHeading) {
    el.catalogHeading.textContent = filtered ? `${selectedBrand} Timepieces` : "All Timepieces";
  }
  document.querySelectorAll("#quickCollectionBar .quick-brand-pill[data-collection]").forEach((pill) => {
    pill.classList.toggle("is-active", pill.dataset.collection === selectedCollection);
  });
}

function selectBrandFromMenu(brand) {
  setMenuOpen(false);

  if (!el.watchGrid) {
    const targetUrl =
      brand === "all"
        ? "index.html#catalog"
        : `index.html?brand=${encodeURIComponent(brand)}#catalog`;
    window.location.href = targetUrl;
    return;
  }

  selectedBrand = brand;
  updateBrandHeader();
  applyFilters();
  const catalogEl = document.getElementById("catalog");
  if (catalogEl) {
    const header = document.getElementById("siteHeader");
    const headerHeight = header ? header.getBoundingClientRect().height : 68;
    const targetY = Math.max(0, window.scrollY + catalogEl.getBoundingClientRect().top - headerHeight);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }
}

function filterByBrand(brand) {
  selectedBrand = brand;
  updateBrandHeader();
  applyFilters();
}

function resetAllFilters() {
  selectedBrand = "all";
  selectedCollection = "all";
  availableOnly = false;
  const movementEl = document.getElementById("movementFilter");
  const conditionEl = document.getElementById("conditionFilter");
  const sortEl = document.getElementById("priceSort");
  if (movementEl) movementEl.value = "all";
  if (conditionEl) conditionEl.value = "all";
  if (sortEl) sortEl.value = "featured";
  document.querySelectorAll("#quickCollectionBar .quick-brand-pill[data-collection]").forEach((pill) => {
    pill.classList.toggle("is-active", pill.dataset.collection === "all");
  });
  const availBtn = document.getElementById("availableOnlyToggle");
  if (availBtn) {
    availBtn.classList.remove("is-active");
    availBtn.setAttribute("aria-pressed", "false");
  }
  updateBrandHeader();
  applyFilters();
}

function handleImageFallback(img) {
  if (!img || img.dataset.fallbackTried) return;
  img.dataset.fallbackTried = "true";
  const src = img.getAttribute("src") || "";
  if (src.endsWith(".jpeg")) img.src = `${src.slice(0, -5)}.jpg`;
  else if (src.endsWith(".jpg")) img.src = `${src.slice(0, -4)}.jpeg`;
}

function handleCardThumbClick(event, watchId, index) {
  event.stopPropagation();
  openProductModal(watchId, index);
}

function buildCatalogCardsOnce() {
  if (!el.watchGrid || cardElementsById.size > 0) return;

  const initialOrderedWatches = sortByFeaturedCurated(watches);

  el.watchGrid.innerHTML = initialOrderedWatches
    .map((w, defaultIdx) => {
      const imgs = getGalleryImages(w);
      const soldOut = isSoldOut(w);
      const thumbs = imgs
        .map(
          (src, idx) => `
          <button
            type="button"
            class="card-thumb-btn"
            aria-label="View photo ${idx + 1} of ${escapeHtml(w.name)}"
            title="View photo ${idx + 1}"
            onclick="handleCardThumbClick(event, ${Number(w.id)}, ${idx})"
          >
            <img src="${escapeHtml(src)}" alt="${escapeHtml(w.name)} preview ${idx + 1}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" />
          </button>
        `
        )
        .join("");

      return `
        <article
          class="watch-card ${soldOut ? "is-sold-out" : ""}"
          data-watch-id="${Number(w.id)}"
          style="order: ${defaultIdx};"
          onclick="openProductModal(${Number(w.id)}, 0)"
        >
          <span class="card-eyebrow">${escapeHtml(w.brand)} &bull; ${escapeHtml(w.condition)}</span>
          <div class="card-media-stage">
            <img src="${escapeHtml(imgs[0] || "")}" alt="${escapeHtml(w.name)}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" />
            ${soldOut ? `<div class="sold-out-banner" aria-label="Sold out">Sold Out &bull; Archived</div>` : ""}
          </div>
          <h3 class="card-title">${escapeHtml(w.name)}</h3>
          <p class="card-meta">${escapeHtml(w.year)} &bull; ${escapeHtml(w.movement)}</p>
          ${imgs.length ? `<div class="card-thumb-strip" role="group" aria-label="Photo previews for ${escapeHtml(w.name)}">${thumbs}</div>` : ""}
          <p class="card-price">${escapeHtml(formatWatchPrice(w))}</p>
        </article>
      `;
    })
    .join("");

  el.watchGrid.querySelectorAll(".watch-card[data-watch-id]").forEach((card) => {
    cardElementsById.set(Number(card.dataset.watchId), card);
  });

  emptyStateEl = document.createElement("div");
  emptyStateEl.style.cssText = "grid-column: 1 / -1; text-align: center; padding: 60px 20px; display: none;";
  emptyStateEl.innerHTML = `
    <p style="font-size: 1.65rem; margin-bottom: 14px;">No timepieces match this exact combination.</p>
    <button type="button" class="btn-primary" onclick="resetAllFilters()">Reset Filters</button>
  `;
  el.watchGrid.appendChild(emptyStateEl);
}

function refreshCatalogCardsState() {
  watches.forEach((w) => {
    const card = cardElementsById.get(Number(w.id));
    if (!card) return;
    const soldOut = isSoldOut(w);
    card.classList.toggle("is-sold-out", soldOut);

    const priceEl = card.querySelector(".card-price");
    if (priceEl) priceEl.textContent = formatWatchPrice(w);

    const stage = card.querySelector(".card-media-stage");
    if (stage) {
      let banner = stage.querySelector(".sold-out-banner");
      if (soldOut && !banner) {
        banner = document.createElement("div");
        banner.className = "sold-out-banner";
        banner.setAttribute("aria-label", "Sold out");
        banner.textContent = "Sold Out • Archived";
        stage.appendChild(banner);
      } else if (!soldOut && banner) {
        banner.remove();
      }
    }
  });
}

function applyFilters() {
  if (!el.watchGrid) return;
  if (cardElementsById.size === 0) buildCatalogCardsOnce();

  const movementEl = document.getElementById("movementFilter");
  const conditionEl = document.getElementById("conditionFilter");
  const sortEl = document.getElementById("priceSort");

  const movement = movementEl ? movementEl.value : "all";
  const condition = conditionEl ? conditionEl.value : "all";
  const sortOrder = sortEl ? sortEl.value : "featured";
  const currency = getActiveCurrency();

  const matching = [];

  watches.forEach((w) => {
    const card = cardElementsById.get(Number(w.id));
    if (!card) return;

    const collections = getWatchCollections(w);
    const isMatch =
      (selectedBrand === "all" || w.brand === selectedBrand) &&
      (selectedCollection === "all" || collections.has(selectedCollection)) &&
      (!availableOnly || !isSoldOut(w)) &&
      (movement === "all" || w.movement === movement) &&
      (condition === "all" || w.condition === condition);

    card.style.display = isMatch ? "" : "none";
    if (isMatch) matching.push(w);
  });

  if (sortOrder === "low-to-high" || sortOrder === "high-to-low") {
    const dir = sortOrder === "low-to-high" ? 1 : -1;
    const curatedOrder = sortByFeaturedCurated(matching);
    const rankMap = new Map(curatedOrder.map((w, idx) => [Number(w.id), idx]));
    const sorted = [...matching].sort((a, b) => {
      const priceA = currency === "USD" ? Number(a.priceUsd) || 0 : Number(a.priceInr) || 0;
      const priceB = currency === "USD" ? Number(b.priceUsd) || 0 : Number(b.priceInr) || 0;
      if (priceA === 0 && priceB === 0) return (rankMap.get(Number(a.id)) || 0) - (rankMap.get(Number(b.id)) || 0);
      if (priceA === 0) return 1;
      if (priceB === 0) return -1;
      return (priceA - priceB) * dir;
    });
    sorted.forEach((w, idx) => {
      const card = cardElementsById.get(Number(w.id));
      if (card) card.style.order = String(idx);
    });
  } else {
    const curated = sortByFeaturedCurated(matching);
    curated.forEach((w, idx) => {
      const card = cardElementsById.get(Number(w.id));
      if (card) card.style.order = String(idx);
    });
  }

  if (el.itemCount) {
    el.itemCount.textContent = `Showing ${matching.length} curated ${matching.length === 1 ? "watch" : "watches"}`;
  }

  if (emptyStateEl) {
    emptyStateEl.style.display = matching.length === 0 ? "block" : "none";
  }
}

// =========================================
// STRAP SELECTOR & ADD TO CART
// =========================================
function getStrapOptions(watch) {
  if (typeof getWatchStrapOptions === "function") return getWatchStrapOptions(watch);
  if (hasSteelBracelet(watch)) {
    return [{ id: "original-steel", label: watch.bracelet || "Stainless Steel Bracelet", extraInr: 0, extraUsd: 0 }];
  }
  return [
    { id: "pictured-strap", label: `${watch.bracelet || "Strap"} (As Pictured)`, extraInr: 0, extraUsd: 0 },
    { id: "black-woven-nylon", label: "Black Woven Nylon Strap", extraInr: 0, extraUsd: 0 },
    { id: "black-matte-fabric", label: "Black Matte Canvas / Fabric Strap", extraInr: 0, extraUsd: 0 },
    { id: "black-smooth-leather", label: "Smooth Black Leather Strap", extraInr: 0, extraUsd: 0 },
    { id: "brown-croc-leather", label: "Brown Croc-Embossed Leather Strap", extraInr: 0, extraUsd: 0 }
  ];
}

function getStrapPricing(watch, strapId) {
  if (typeof getUnitPricesWithStrap === "function") {
    return getUnitPricesWithStrap(watch, strapId);
  }
  return {
    unitInr: Number(watch.priceInr) || 0,
    unitUsd: Number(watch.priceUsd) || 0,
    extraInr: 0,
    extraUsd: 0
  };
}

function renderModalStrapSelector(watch) {
  if (!el.modalStrapSection || !el.modalStrapSelect) return;

  if (isSoldOut(watch) || isInquiryOnly(watch) || hasSteelBracelet(watch)) {
    el.modalStrapSection.style.display = "none";
    selectedModalStrapId = getStrapOptions(watch)[0].id;
    return;
  }

  const options = getStrapOptions(watch);
  selectedModalStrapId = options[0].id;
  el.modalStrapSection.style.display = "flex";
  el.modalStrapSelect.innerHTML = options
    .map((opt) => {
      const extra =
        opt.extraInr > 0 || opt.extraUsd > 0
          ? ` (+${formatPriceText(opt.extraInr, opt.extraUsd)})`
          : "";
      return `<option value="${escapeHtml(opt.id)}">${escapeHtml(opt.label)}${escapeHtml(extra)}</option>`;
    })
    .join("");

  updateModalPricingForStrap();
}

function updateModalPricingForStrap() {
  if (!activeWatch || isSoldOut(activeWatch) || isInquiryOnly(activeWatch) || !el.modalPrice) return;
  const pricing = getStrapPricing(activeWatch, selectedModalStrapId);
  const currency = getActiveCurrency();
  const zeroLabel = currency === "USD" ? "$0" : "₹0";
  el.modalPrice.textContent = formatPriceText(pricing.unitInr, pricing.unitUsd);

  if (el.modalStrapNote) {
    el.modalStrapNote.textContent =
      pricing.extraInr > 0 || pricing.extraUsd > 0
        ? `Includes +${formatPriceText(pricing.extraInr, pricing.extraUsd)} strap upgrade`
        : `Default strap as pictured — swap options at ${zeroLabel} extra`;
  }
}

function handleModalStrapChange() {
  if (!el.modalStrapSelect) return;
  selectedModalStrapId = el.modalStrapSelect.value;
  updateModalPricingForStrap();

  if (el.modalAddToCartBtn && activeWatch && !isSoldOut(activeWatch) && !isInquiryOnly(activeWatch)) {
    clearTimeout(addToCartResetTimer);
    el.modalAddToCartBtn.textContent = isInCart(activeWatch.id) ? "In Cart (Add Another)" : "Add to Cart";
    el.modalAddToCartBtn.classList.remove("is-added");
  }
}

function handleModalPrimaryAction() {
  if (!activeWatch) return;

  if (isSoldOut(activeWatch) || isInquiryOnly(activeWatch)) {
    openInquiryModalForProduct(activeWatch.id);
    return;
  }

  if (typeof addWatchToCart === "function" && addWatchToCart(activeWatch.id, 1, selectedModalStrapId)) {
    clearTimeout(addToCartResetTimer);
    if (el.modalAddToCartBtn) {
      el.modalAddToCartBtn.textContent = "Added to Cart";
      el.modalAddToCartBtn.classList.add("is-added");
      addToCartResetTimer = setTimeout(() => {
        if (el.modalAddToCartBtn && activeWatch && !isSoldOut(activeWatch)) {
          el.modalAddToCartBtn.textContent = "In Cart (Add Another)";
          el.modalAddToCartBtn.classList.remove("is-added");
        }
      }, 1800);
    }
    if (el.modalViewCartLink) {
      el.modalViewCartLink.style.display = "inline-block";
    }
  }
}

// =========================================
// PRODUCT MODAL & ZOOM GALLERY
// =========================================
function syncModalSoldOutBanner(soldOut) {
  if (!el.galleryScrollerWrap) return;
  const existing = el.galleryScrollerWrap.querySelector(".modal-sold-out-banner");
  if (soldOut && !existing) {
    const banner = document.createElement("div");
    banner.className = "sold-out-banner modal-sold-out-banner";
    banner.setAttribute("aria-label", "Sold out");
    banner.textContent = "Sold Out • Archived";
    el.galleryScrollerWrap.appendChild(banner);
  } else if (!soldOut && existing) {
    existing.remove();
  }
}

function jumpGalleryTo(index) {
  const imgs = getGalleryImages(activeWatch);
  if (!imgs.length || !el.photoTrack) {
    activeImageIndex = 0;
    updateDots();
    return;
  }

  activeImageIndex = Math.max(0, Math.min(index, imgs.length - 1));
  const prevBehavior = el.photoTrack.style.scrollBehavior;
  el.photoTrack.style.scrollBehavior = "auto";
  el.photoTrack.scrollLeft = activeImageIndex * el.photoTrack.clientWidth;
  updateDots();

  requestAnimationFrame(() => {
    if (!el.photoTrack) return;
    el.photoTrack.scrollLeft = activeImageIndex * el.photoTrack.clientWidth;
    el.photoTrack.style.scrollBehavior = prevBehavior || "";
    updateDots();
  });
}

function openProductModal(watchId, startIndex = 0) {
  if (!el.modalBackdrop) return;
  const watch = watches.find((w) => Number(w.id) === Number(watchId));
  if (!watch) return;

  const wasAlreadyOpen = el.modalBackdrop.classList.contains("open");
  clearTimeout(addToCartResetTimer);
  activeWatch = watch;
  const imgs = getGalleryImages(watch);
  activeImageIndex = Math.max(0, Math.min(Number(startIndex) || 0, Math.max(0, imgs.length - 1)));

  const soldOut = isSoldOut(watch);
  const inquiryOnly = isInquiryOnly(watch);
  const inCart = isInCart(watch.id);

  if (el.modalCard) el.modalCard.classList.toggle("is-sold-out", soldOut);
  syncModalSoldOutBanner(soldOut);

  if (el.modalEyebrow) el.modalEyebrow.textContent = `${watch.brand} • ${watch.year}`;
  if (el.modalTitle) el.modalTitle.textContent = watch.name;
  if (el.modalPrice) {
    const formattedPrice = escapeHtml(formatWatchPrice(watch));
    el.modalPrice.innerHTML =
      soldOut && !inquiryOnly
        ? `<span class="modal-price-strike">${formattedPrice}</span> <span class="modal-sold-out-tag">Sold Out</span>`
        : formattedPrice;
  }

  if (el.modalAddToCartBtn) {
    el.modalAddToCartBtn.classList.remove("is-added");
    if (inquiryOnly) el.modalAddToCartBtn.textContent = "Inquire for Pricing & Availability";
    else if (soldOut) el.modalAddToCartBtn.textContent = "Sold Out — Inquire to Source Similar";
    else if (inCart) el.modalAddToCartBtn.textContent = "In Cart (Add Another)";
    else el.modalAddToCartBtn.textContent = "Add to Cart";
  }

  if (el.modalViewCartLink) {
    const count = typeof getCartTotalCount === "function" ? getCartTotalCount() : 0;
    el.modalViewCartLink.style.display = count > 0 ? "inline-block" : "none";
  }

  if (el.modalDescription) el.modalDescription.textContent = watch.description;
  renderModalGallery();
  renderModalSpecs();
  renderModalStrapSelector(watch);

  if (!wasAlreadyOpen) {
    acquireModalScrollLock();
  }

  el.modalBackdrop.classList.add("open");
  el.modalBackdrop.setAttribute("aria-hidden", "false");
  if (el.modalCard) el.modalCard.scrollTop = 0;
  jumpGalleryTo(activeImageIndex);
}

function closeProductModal() {
  if (!el.modalBackdrop) return;
  const wasOpen = el.modalBackdrop.classList.contains("open");
  clearTimeout(addToCartResetTimer);
  resetSlideZooms();
  jumpGalleryTo(0);
  el.modalBackdrop.classList.remove("open");
  el.modalBackdrop.setAttribute("aria-hidden", "true");
  if (wasOpen) {
    releaseModalScrollLock();
  }
}

function updateZoomButton() {
  if (!el.toggleZoomBtn || !el.zoomBtnIcon) return;
  el.toggleZoomBtn.classList.toggle("active", isSlideZoomed);
  el.toggleZoomBtn.setAttribute("aria-pressed", String(isSlideZoomed));
  el.toggleZoomBtn.title = isSlideZoomed ? "Zoom out" : "Zoom in";
  el.zoomBtnIcon.innerHTML = isSlideZoomed
    ? `<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5M8 11h6" />`
    : `<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />`;
}

function resetSlideZooms() {
  if (!el.photoTrack) return;
  isSlideZoomed = false;
  el.photoTrack.querySelectorAll(".modal-slide").forEach((slide) => {
    slide.classList.remove("is-zoomed");
    const img = slide.querySelector("img");
    if (img) img.style.transformOrigin = "center center";
  });
  updateZoomButton();
}

function toggleSlideZoom() {
  if (!el.photoTrack) return;
  const slide = el.photoTrack.querySelectorAll(".modal-slide")[activeImageIndex];
  if (!slide) return;
  isSlideZoomed = !isSlideZoomed;
  slide.classList.toggle("is-zoomed", isSlideZoomed);
  const img = slide.querySelector("img");
  if (img && !isSlideZoomed) img.style.transformOrigin = "center center";
  updateZoomButton();
}

function setZoomOrigin(slide, img, clientX, clientY) {
  const rect = slide.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
  const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
  img.style.transformOrigin = `${x}% ${y}%`;
}

function renderModalGallery() {
  if (!el.photoTrack || !el.galleryDots || !activeWatch) return;
  const imgs = getGalleryImages(activeWatch);
  isSlideZoomed = false;
  updateZoomButton();

  el.photoTrack.innerHTML = imgs
    .map(
      (src, idx) => `
      <div class="modal-slide">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(activeWatch.name)} — view ${idx + 1}" decoding="async" onerror="handleImageFallback(this)" />
      </div>
    `
    )
    .join("");

  el.photoTrack.querySelectorAll(".modal-slide").forEach((slide) => {
    const img = slide.querySelector("img");
    if (!img) return;
    slide.addEventListener("mousemove", (e) => {
      if (slide.classList.contains("is-zoomed")) setZoomOrigin(slide, img, e.clientX, e.clientY);
    });
    slide.addEventListener("touchmove", (e) => {
      if (slide.classList.contains("is-zoomed") && e.touches.length) {
        setZoomOrigin(slide, img, e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    slide.addEventListener("click", () => {
      if (slide.classList.contains("is-zoomed")) resetSlideZooms();
    });
  });

  el.galleryDots.innerHTML = imgs
    .map(
      (_, idx) => `
      <button
        type="button"
        class="gallery-dot ${idx === activeImageIndex ? "active" : ""}"
        aria-label="View photo ${idx + 1}"
        onclick="scrollToGalleryIndex(${idx})"
      ></button>
    `
    )
    .join("");

  const multi = imgs.length > 1;
  if (el.prevImgBtn) el.prevImgBtn.style.display = multi ? "grid" : "none";
  if (el.nextImgBtn) el.nextImgBtn.style.display = multi ? "grid" : "none";
}

function scrollToGalleryIndex(index) {
  if (!el.photoTrack || !activeWatch) return;
  const imgs = getGalleryImages(activeWatch);
  if (!imgs.length) return;
  resetSlideZooms();
  activeImageIndex = Math.max(0, Math.min(index, imgs.length - 1));
  el.photoTrack.scrollTo({ left: activeImageIndex * el.photoTrack.clientWidth, behavior: "smooth" });
  updateDots();
}

function updateDots() {
  if (!el.galleryDots) return;
  el.galleryDots.querySelectorAll(".gallery-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === activeImageIndex);
  });
}

function renderModalSpecs() {
  if (!el.modalSpecsList || !activeWatch) return;
  const specs = [
    ["Watchmaker", activeWatch.brand],
    ["Era / Year", activeWatch.year],
    ["Movement", activeWatch.movement],
    ["Caliber", activeWatch.caliber],
    ["Case", activeWatch.caseSize],
    ["Bracelet / Strap", activeWatch.bracelet],
    ["Condition Grade", activeWatch.condition]
  ];

  el.modalSpecsList.innerHTML = specs
    .map(
      ([label, value]) => `
      <div class="spec-row">
        <span class="spec-label">${escapeHtml(label)}</span>
        <span class="spec-value">${escapeHtml(value)}</span>
      </div>
    `
    )
    .join("");
}

if (el.toggleZoomBtn) {
  el.toggleZoomBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleSlideZoom();
  });
}

if (el.photoTrack) {
  el.photoTrack.addEventListener("scroll", () => {
    if (!el.photoTrack.clientWidth) return;
    const idx = Math.round(el.photoTrack.scrollLeft / el.photoTrack.clientWidth);
    if (idx !== activeImageIndex) {
      resetSlideZooms();
      activeImageIndex = idx;
      updateDots();
    }
  });
}

if (el.prevImgBtn) {
  el.prevImgBtn.addEventListener("click", () => {
    const total = getGalleryImages(activeWatch).length;
    if (total) scrollToGalleryIndex((activeImageIndex - 1 + total) % total);
  });
}

if (el.nextImgBtn) {
  el.nextImgBtn.addEventListener("click", () => {
    const total = getGalleryImages(activeWatch).length;
    if (total) scrollToGalleryIndex((activeImageIndex + 1) % total);
  });
}

if (el.closeModalBtn) el.closeModalBtn.addEventListener("click", closeProductModal);

if (el.modalBackdrop) {
  el.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === el.modalBackdrop) closeProductModal();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && el.modalBackdrop && el.modalBackdrop.classList.contains("open")) {
    closeProductModal();
  }
});

window.addEventListener("hok:currencychange", () => {
  refreshCatalogCardsState();
  applyFilters();
  if (activeWatch && el.modalBackdrop && el.modalBackdrop.classList.contains("open")) {
    const soldOut = isSoldOut(activeWatch);
    const inquiryOnly = isInquiryOnly(activeWatch);
    if (el.modalPrice) {
      const formattedPrice = escapeHtml(formatWatchPrice(activeWatch));
      el.modalPrice.innerHTML =
        soldOut && !inquiryOnly
          ? `<span class="modal-price-strike">${formattedPrice}</span> <span class="modal-sold-out-tag">Sold Out</span>`
          : formattedPrice;
    }
    if (el.modalStrapSection && el.modalStrapSection.style.display !== "none" && el.modalStrapSelect) {
      const options = getStrapOptions(activeWatch);
      Array.from(el.modalStrapSelect.options).forEach((optEl) => {
        const match = options.find((o) => o.id === optEl.value);
        if (!match) return;
        const extra =
          match.extraInr > 0 || match.extraUsd > 0
            ? ` (+${formatPriceText(match.extraInr, match.extraUsd)})`
            : "";
        optEl.textContent = `${match.label}${extra}`;
      });
      updateModalPricingForStrap();
    }
  }
});

const initialBrandParam = new URLSearchParams(window.location.search).get("brand");
if (initialBrandParam) {
  selectedBrand = initialBrandParam;
  updateBrandHeader();
}

buildCatalogCardsOnce();
applyFilters();
syncInventorySheet();

// =========================================
// HERO SHOWCASE: MOBILE SCROLL + DESKTOP DOCK
// =========================================
function initHeroWatchDock() {
  const scroller = document.getElementById("heroDockScroller");
  const track = document.getElementById("heroDockTrack");
  const caption = document.getElementById("heroDockCaption");
  const glow = document.getElementById("heroDockGlow");
  if (!scroller || !track || typeof watches === "undefined") return;

  const desktopMedia = window.matchMedia("(min-width: 1100px) and (hover: hover) and (pointer: fine)");
  const MAX_SCALE = 1.55;
  const INFLUENCE_PX = 150;
  const GAP_PX = 10;
  const SMOOTHING = 0.22;

  const dockWatches = sortByFeaturedCurated(watches);
  const dockLoadMode = desktopMedia.matches ? "eager" : "lazy";
  const initialCaptionTitle = "Swipe around, Find the one that fits.";
  const initialCaptionBio = `Explore ${dockWatches.length} curated mechanical & vintage pieces`;

  track.innerHTML = dockWatches
    .map((w) => {
      const firstImg = sanitizeImageUrl((w.images && w.images[0]) || "");
      return `
        <button
          type="button"
          class="hero-dock-item"
          role="listitem"
          data-watch-id="${Number(w.id)}"
          data-watch-title="${escapeHtml(w.name)}"
          data-watch-bio="${escapeHtml(w.hoverBio || w.description || "")}"
          aria-label="Inspect ${escapeHtml(w.name)}"
          onclick="openProductModal(${Number(w.id)}, 0)"
        >
          <img src="${escapeHtml(firstImg)}" alt="${escapeHtml(w.name)}" loading="${dockLoadMode}" decoding="async" onerror="handleImageFallback(this)" />
        </button>
      `;
    })
    .join("");

  let prevArrow = scroller.querySelector(".hero-mobile-arrow.prev");
  let nextArrow = scroller.querySelector(".hero-mobile-arrow.next");
  if (!prevArrow) {
    prevArrow = document.createElement("button");
    prevArrow.type = "button";
    prevArrow.className = "hero-mobile-arrow prev";
    prevArrow.setAttribute("aria-label", "Scroll left to previous timepiece");
    prevArrow.textContent = "‹";
    scroller.appendChild(prevArrow);
  }
  if (!nextArrow) {
    nextArrow = document.createElement("button");
    nextArrow.type = "button";
    nextArrow.className = "hero-mobile-arrow next";
    nextArrow.setAttribute("aria-label", "Scroll right to next timepiece");
    nextArrow.textContent = "›";
    scroller.appendChild(nextArrow);
  }

  const items = Array.from(track.querySelectorAll(".hero-dock-item"));
  if (!items.length) return;

  function setDockCaption(titleText, bioText) {
    if (!caption) return;
    let titleEl = caption.querySelector(".hero-dock-caption-title");
    let bioEl = caption.querySelector(".hero-dock-caption-bio");
    if (!titleEl || !bioEl) {
      caption.innerHTML = `
        <span class="hero-dock-caption-title"></span>
        <span class="hero-dock-caption-bio"></span>
      `;
      titleEl = caption.querySelector(".hero-dock-caption-title");
      bioEl = caption.querySelector(".hero-dock-caption-bio");
    }
    if (titleEl.textContent !== titleText) titleEl.textContent = titleText;
    if (bioEl.textContent !== bioText) bioEl.textContent = bioText;
  }

  function centerMobileTrackOnMiddle() {
    if (desktopMedia.matches || !items.length) return;
    const midItem = items[Math.floor(items.length / 2)];
    if (!midItem) return;
    const targetLeft = Math.max(
      0,
      midItem.offsetLeft + midItem.offsetWidth / 2 - track.clientWidth / 2
    );
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollBehavior = "auto";
    track.scrollLeft = targetLeft;
    requestAnimationFrame(() => {
      track.scrollLeft = targetLeft;
      track.style.scrollBehavior = prevBehavior || "";
    });
  }

  function syncMobileCenteredCaption() {
    if (desktopMedia.matches) return;
    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let closest = items[0];
    let minDist = Infinity;

    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      const itemCenter = r.left + r.width / 2;
      const d = Math.abs(trackCenter - itemCenter);
      if (d < minDist) {
        minDist = d;
        closest = item;
      }
    });

    if (closest) {
      setDockCaption(closest.dataset.watchTitle || "", closest.dataset.watchBio || "");
    }
  }

  setDockCaption(initialCaptionTitle, initialCaptionBio);

  let hasMobileScrolled = false;
  let mobileScrollRaf = null;
  track.addEventListener("scroll", () => {
    if (desktopMedia.matches) return;
    hasMobileScrolled = true;
    if (mobileScrollRaf === null) {
      mobileScrollRaf = requestAnimationFrame(() => {
        mobileScrollRaf = null;
        if (hasMobileScrolled) syncMobileCenteredCaption();
      });
    }
  }, { passive: true });

  prevArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    hasMobileScrolled = true;
    const step = (items[0] ? items[0].offsetWidth : 96) + 14;
    const nextLeft = Math.max(0, track.scrollLeft - step);
    track.scrollTo({ left: nextLeft, behavior: "smooth" });
  });

  nextArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    hasMobileScrolled = true;
    const step = (items[0] ? items[0].offsetWidth : 96) + 14;
    const maxLeft = Math.max(0, track.scrollWidth - track.clientWidth);
    const nextLeft = Math.min(maxLeft, track.scrollLeft + step);
    track.scrollTo({ left: nextLeft, behavior: "smooth" });
  });

  if (desktopMedia.matches) {
    items.forEach((item) => {
      const img = item.querySelector("img");
      if (img) img.loading = "eager";
    });
  }

  const currentScales = items.map(() => 1);
  const targetScales = items.map(() => 1);
  const currentShifts = items.map(() => 0);

  let baseItemWidth = 42;
  let pointerClientX = null;
  let currentGlowX = null;
  let isHovering = false;
  let rafId = null;

  function applyBaseSizing() {
    if (!desktopMedia.matches) {
      items.forEach((item) => {
        item.style.width = "";
        item.style.height = "";
        item.style.transform = "";
      });
      return;
    }
    const count = items.length;
    const usableWidth = Math.max(700, track.clientWidth - 130);
    baseItemWidth = Math.max(30, Math.min(44, Math.floor((usableWidth - GAP_PX * (count - 1)) / count)));
    const baseItemHeight = Math.round(baseItemWidth * 1.24);

    track.style.gap = `${GAP_PX}px`;
    items.forEach((item) => {
      item.style.width = `${baseItemWidth}px`;
      item.style.height = `${baseItemHeight}px`;
    });
  }

  function computeTargetScales() {
    if (!desktopMedia.matches || !isHovering || pointerClientX === null) {
      for (let i = 0; i < targetScales.length; i++) {
        targetScales[i] = 1;
      }
      if (desktopMedia.matches || !hasMobileScrolled) {
        setDockCaption(initialCaptionTitle, initialCaptionBio);
      }
      return;
    }

    let closestItem = null;
    let closestDist = Infinity;

    items.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(pointerClientX - center);

      if (dist < closestDist) {
        closestDist = dist;
        closestItem = item;
      }

      let scale = 1;
      if (dist < INFLUENCE_PX) {
        const normalized = dist / INFLUENCE_PX;
        const weight = 0.5 * (1 + Math.cos(Math.PI * normalized));
        scale = 1 + (MAX_SCALE - 1) * weight;
      }
      targetScales[idx] = scale;
    });

    if (closestItem && closestDist < INFLUENCE_PX * 0.75) {
      setDockCaption(
        closestItem.dataset.watchTitle || "",
        closestItem.dataset.watchBio || ""
      );
    } else {
      setDockCaption(initialCaptionTitle, initialCaptionBio);
    }
  }

  function computeTargetShifts(scales) {
    const n = scales.length;
    const shifts = new Array(n).fill(0);
    const extraHalfWidths = scales.map((s) => Math.max(0, (baseItemWidth * (s - 1)) / 2));

    for (let i = 0; i < n; i++) {
      let pushFromLeft = 0;
      let pushFromRight = 0;

      for (let j = 0; j < i; j++) {
        const falloff = Math.max(0, 1 - (i - j) / 4);
        pushFromLeft += extraHalfWidths[j] * 1.15 * falloff;
      }

      for (let k = i + 1; k < n; k++) {
        const falloff = Math.max(0, 1 - (k - i) / 4);
        pushFromRight += extraHalfWidths[k] * 1.15 * falloff;
      }

      shifts[i] = pushFromLeft - pushFromRight;
    }

    return shifts;
  }

  function animateLoop() {
    rafId = null;
    computeTargetScales();

    let needsMoreFrames = false;

    if (glow && isHovering && pointerClientX !== null) {
      const scrollerRect = scroller.getBoundingClientRect();
      const targetGlowX = Math.max(80, Math.min(scrollerRect.width - 80, pointerClientX - scrollerRect.left));
      if (currentGlowX === null) {
        currentGlowX = targetGlowX;
      } else {
        const glowDiff = targetGlowX - currentGlowX;
        if (Math.abs(glowDiff) > 0.2) {
          currentGlowX += glowDiff * 0.24;
          needsMoreFrames = true;
        } else {
          currentGlowX = targetGlowX;
        }
      }
      glow.style.transform = `translate3d(${currentGlowX.toFixed(1)}px, 0, 0)`;
    }

    for (let i = 0; i < items.length; i++) {
      const diff = targetScales[i] - currentScales[i];
      if (Math.abs(diff) > 0.002) {
        currentScales[i] += diff * SMOOTHING;
        needsMoreFrames = true;
      } else {
        currentScales[i] = targetScales[i];
      }
    }

    const targetShifts = computeTargetShifts(currentScales);

    items.forEach((item, idx) => {
      const shiftDiff = targetShifts[idx] - currentShifts[idx];
      if (Math.abs(shiftDiff) > 0.05) {
        currentShifts[idx] += shiftDiff * SMOOTHING;
        needsMoreFrames = true;
      } else {
        currentShifts[idx] = targetShifts[idx];
      }

      const s = currentScales[idx];
      const tx = currentShifts[idx];
      const liftPx = -((s - 1) * 12);

      item.style.transform = `translate3d(${tx.toFixed(2)}px, ${liftPx.toFixed(2)}px, 0) scale(${s.toFixed(3)})`;
      item.style.zIndex = s > 1.35 ? "4" : s > 1.08 ? "2" : "1";
      item.classList.toggle("is-focused", s > 1.28);
    });

    if (needsMoreFrames || isHovering) {
      rafId = requestAnimationFrame(animateLoop);
    }
  }

  function startLoop() {
    if (rafId === null) {
      rafId = requestAnimationFrame(animateLoop);
    }
  }

  scroller.addEventListener("mouseenter", (e) => {
    if (!desktopMedia.matches) return;
    isHovering = true;
    pointerClientX = e.clientX;
    scroller.classList.add("is-active");
    startLoop();
  });

  scroller.addEventListener("mousemove", (e) => {
    if (!desktopMedia.matches) return;
    isHovering = true;
    pointerClientX = e.clientX;
    scroller.classList.add("is-active");
    startLoop();
  });

  scroller.addEventListener("mouseleave", () => {
    isHovering = false;
    pointerClientX = null;
    scroller.classList.remove("is-active");
    startLoop();
  });

  window.addEventListener("resize", () => {
    applyBaseSizing();
    if (!desktopMedia.matches) {
      isHovering = false;
      pointerClientX = null;
      currentGlowX = null;
      scroller.classList.remove("is-active");
      items.forEach((item, idx) => {
        currentScales[idx] = 1;
        targetScales[idx] = 1;
        currentShifts[idx] = 0;
        item.style.transform = "";
        item.style.zIndex = "";
        item.classList.remove("is-focused");
      });
      if (hasMobileScrolled) {
        syncMobileCenteredCaption();
      } else {
        centerMobileTrackOnMiddle();
        setDockCaption(initialCaptionTitle, initialCaptionBio);
      }
      return;
    }
    startLoop();
  }, { passive: true });

  applyBaseSizing();
  centerMobileTrackOnMiddle();
  setDockCaption(initialCaptionTitle, initialCaptionBio);
}

// =========================================
// HERO SHOWCASE: MOBILE SCROLL + DESKTOP DOCK
// =========================================
const HERO_DOCK_ORDER_IDS = [
  14, 3, 19, 8, 22, 1, 11, 17, 5, 21, 9, 6, 15, 2, 23, 12, 7, 18, 4, 13, 10, 20, 16
];

function getJumbledDockWatches(watchList) {
  const byId = new Map(watchList.map((w) => [Number(w.id), w]));
  const ordered = [];
  const seen = new Set();

  HERO_DOCK_ORDER_IDS.forEach((id) => {
    const watch = byId.get(Number(id));
    if (watch && !seen.has(watch.id)) {
      ordered.push(watch);
      seen.add(watch.id);
    }
  });

  watchList.forEach((watch) => {
    if (!seen.has(watch.id)) {
      ordered.push(watch);
      seen.add(watch.id);
    }
  });

  return ordered;
}

function initHeroWatchDock() {
  const scroller = document.getElementById("heroDockScroller");
  const track = document.getElementById("heroDockTrack");
  const caption = document.getElementById("heroDockCaption");
  const glow = document.getElementById("heroDockGlow");
  if (!scroller || !track || typeof watches === "undefined") return;

  const desktopMedia = window.matchMedia("(min-width: 1100px) and (hover: hover) and (pointer: fine)");
  const MAX_SCALE = 1.55;
  const INFLUENCE_PX = 150;
  const GAP_PX = 10;
  const SMOOTHING = 0.22;

  const dockWatches = getJumbledDockWatches(watches);
  const dockLoadMode = desktopMedia.matches ? "eager" : "lazy";
  const desktopInitialTitle = "Brush over a piece. Find the one that fits.";
  const mobileInitialTitle = "Swipe around, Find the one that fits.";
  const getInitialCaptionTitle = () =>
    desktopMedia.matches ? desktopInitialTitle : mobileInitialTitle;
  const initialCaptionBio = `Explore ${dockWatches.length} curated mechanical & vintage pieces`;

  track.innerHTML = dockWatches
    .map((w) => {
      const firstImg = sanitizeImageUrl((w.images && w.images[0]) || "");
      return `
        <button
          type="button"
          class="hero-dock-item"
          role="listitem"
          data-watch-id="${Number(w.id)}"
          data-watch-title="${escapeHtml(w.name)}"
          data-watch-bio="${escapeHtml(w.hoverBio || w.description || "")}"
          aria-label="Inspect ${escapeHtml(w.name)}"
          onclick="openProductModal(${Number(w.id)}, 0)"
        >
          <img src="${escapeHtml(firstImg)}" alt="${escapeHtml(w.name)}" loading="${dockLoadMode}" decoding="async" onerror="handleImageFallback(this)" />
        </button>
      `;
    })
    .join("");

  let prevArrow = scroller.querySelector(".hero-mobile-arrow.prev");
  let nextArrow = scroller.querySelector(".hero-mobile-arrow.next");
  if (!prevArrow) {
    prevArrow = document.createElement("button");
    prevArrow.type = "button";
    prevArrow.className = "hero-mobile-arrow prev";
    prevArrow.setAttribute("aria-label", "Scroll left to previous timepiece");
    prevArrow.textContent = "‹";
    scroller.appendChild(prevArrow);
  }
  if (!nextArrow) {
    nextArrow = document.createElement("button");
    nextArrow.type = "button";
    nextArrow.className = "hero-mobile-arrow next";
    nextArrow.setAttribute("aria-label", "Scroll right to next timepiece");
    nextArrow.textContent = "›";
    scroller.appendChild(nextArrow);
  }

  const items = Array.from(track.querySelectorAll(".hero-dock-item"));
  if (!items.length) return;

  function setDockCaption(titleText, bioText) {
    if (!caption) return;
    let titleEl = caption.querySelector(".hero-dock-caption-title");
    let bioEl = caption.querySelector(".hero-dock-caption-bio");
    if (!titleEl || !bioEl) {
      caption.innerHTML = `
        <span class="hero-dock-caption-title"></span>
        <span class="hero-dock-caption-bio"></span>
      `;
      titleEl = caption.querySelector(".hero-dock-caption-title");
      bioEl = caption.querySelector(".hero-dock-caption-bio");
    }
    if (titleEl.textContent !== titleText) titleEl.textContent = titleText;
    if (bioEl.textContent !== bioText) bioEl.textContent = bioText;
  }

  function centerMobileTrackOnMiddle() {
    if (desktopMedia.matches || !items.length) return;
    const midItem = items[Math.floor(items.length / 2)];
    if (!midItem) return;
    const targetLeft = Math.max(
      0,
      midItem.offsetLeft + midItem.offsetWidth / 2 - track.clientWidth / 2
    );
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollBehavior = "auto";
    track.scrollLeft = targetLeft;
    requestAnimationFrame(() => {
      track.scrollLeft = targetLeft;
      track.style.scrollBehavior = prevBehavior || "";
    });
  }

  function syncMobileCenteredCaption() {
    if (desktopMedia.matches) return;
    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let closest = items[0];
    let minDist = Infinity;

    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      const itemCenter = r.left + r.width / 2;
      const d = Math.abs(trackCenter - itemCenter);
      if (d < minDist) {
        minDist = d;
        closest = item;
      }
    });

    if (closest) {
      setDockCaption(closest.dataset.watchTitle || "", closest.dataset.watchBio || "");
    }
  }

  setDockCaption(getInitialCaptionTitle(), initialCaptionBio);

  let hasMobileScrolled = false;
  let mobileScrollRaf = null;
  track.addEventListener("scroll", () => {
    if (desktopMedia.matches) return;
    hasMobileScrolled = true;
    if (mobileScrollRaf === null) {
      mobileScrollRaf = requestAnimationFrame(() => {
        mobileScrollRaf = null;
        if (hasMobileScrolled) syncMobileCenteredCaption();
      });
    }
  }, { passive: true });

  prevArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    hasMobileScrolled = true;
    const step = (items[0] ? items[0].offsetWidth : 96) + 14;
    const nextLeft = Math.max(0, track.scrollLeft - step);
    track.scrollTo({ left: nextLeft, behavior: "smooth" });
  });

  nextArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    hasMobileScrolled = true;
    const step = (items[0] ? items[0].offsetWidth : 96) + 14;
    const maxLeft = Math.max(0, track.scrollWidth - track.clientWidth);
    const nextLeft = Math.min(maxLeft, track.scrollLeft + step);
    track.scrollTo({ left: nextLeft, behavior: "smooth" });
  });

  if (desktopMedia.matches) {
    items.forEach((item) => {
      const img = item.querySelector("img");
      if (img) img.loading = "eager";
    });
  }

  const currentScales = items.map(() => 1);
  const targetScales = items.map(() => 1);
  const currentShifts = items.map(() => 0);

  let baseItemWidth = 42;
  let pointerClientX = null;
  let currentGlowX = null;
  let isHovering = false;
  let rafId = null;

  function applyBaseSizing() {
    if (!desktopMedia.matches) {
      items.forEach((item) => {
        item.style.width = "";
        item.style.height = "";
        item.style.transform = "";
      });
      return;
    }
    const count = items.length;
    const usableWidth = Math.max(700, track.clientWidth - 130);
    baseItemWidth = Math.max(30, Math.min(44, Math.floor((usableWidth - GAP_PX * (count - 1)) / count)));
    const baseItemHeight = Math.round(baseItemWidth * 1.24);

    track.style.gap = `${GAP_PX}px`;
    items.forEach((item) => {
      item.style.width = `${baseItemWidth}px`;
      item.style.height = `${baseItemHeight}px`;
    });
  }

  function computeTargetScales() {
    if (!desktopMedia.matches || !isHovering || pointerClientX === null) {
      for (let i = 0; i < targetScales.length; i++) {
        targetScales[i] = 1;
      }
      if (desktopMedia.matches || !hasMobileScrolled) {
        setDockCaption(getInitialCaptionTitle(), initialCaptionBio);
      }
      return;
    }

    let closestItem = null;
    let closestDist = Infinity;

    items.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(pointerClientX - center);

      if (dist < closestDist) {
        closestDist = dist;
        closestItem = item;
      }

      let scale = 1;
      if (dist < INFLUENCE_PX) {
        const normalized = dist / INFLUENCE_PX;
        const weight = 0.5 * (1 + Math.cos(Math.PI * normalized));
        scale = 1 + (MAX_SCALE - 1) * weight;
      }
      targetScales[idx] = scale;
    });

    if (closestItem && closestDist < INFLUENCE_PX * 0.75) {
      setDockCaption(
        closestItem.dataset.watchTitle || "",
        closestItem.dataset.watchBio || ""
      );
    } else {
      setDockCaption(getInitialCaptionTitle(), initialCaptionBio);
    }
  }

  function computeTargetShifts(scales) {
    const n = scales.length;
    const shifts = new Array(n).fill(0);
    const extraHalfWidths = scales.map((s) => Math.max(0, (baseItemWidth * (s - 1)) / 2));

    for (let i = 0; i < n; i++) {
      let pushFromLeft = 0;
      let pushFromRight = 0;

      for (let j = 0; j < i; j++) {
        const falloff = Math.max(0, 1 - (i - j) / 4);
        pushFromLeft += extraHalfWidths[j] * 1.15 * falloff;
      }

      for (let k = i + 1; k < n; k++) {
        const falloff = Math.max(0, 1 - (k - i) / 4);
        pushFromRight += extraHalfWidths[k] * 1.15 * falloff;
      }

      shifts[i] = pushFromLeft - pushFromRight;
    }

    return shifts;
  }

  function animateLoop() {
    rafId = null;
    computeTargetScales();

    let needsMoreFrames = false;

    if (glow && isHovering && pointerClientX !== null) {
      const scrollerRect = scroller.getBoundingClientRect();
      const targetGlowX = Math.max(80, Math.min(scrollerRect.width - 80, pointerClientX - scrollerRect.left));
      if (currentGlowX === null) {
        currentGlowX = targetGlowX;
      } else {
        const glowDiff = targetGlowX - currentGlowX;
        if (Math.abs(glowDiff) > 0.2) {
          currentGlowX += glowDiff * 0.24;
          needsMoreFrames = true;
        } else {
          currentGlowX = targetGlowX;
        }
      }
      glow.style.transform = `translate3d(${currentGlowX.toFixed(1)}px, 0, 0)`;
    }

    for (let i = 0; i < items.length; i++) {
      const diff = targetScales[i] - currentScales[i];
      if (Math.abs(diff) > 0.002) {
        currentScales[i] += diff * SMOOTHING;
        needsMoreFrames = true;
      } else {
        currentScales[i] = targetScales[i];
      }
    }

    const targetShifts = computeTargetShifts(currentScales);

    items.forEach((item, idx) => {
      const shiftDiff = targetShifts[idx] - currentShifts[idx];
      if (Math.abs(shiftDiff) > 0.05) {
        currentShifts[idx] += shiftDiff * SMOOTHING;
        needsMoreFrames = true;
      } else {
        currentShifts[idx] = targetShifts[idx];
      }

      const s = currentScales[idx];
      const tx = currentShifts[idx];
      const liftPx = -((s - 1) * 12);

      item.style.transform = `translate3d(${tx.toFixed(2)}px, ${liftPx.toFixed(2)}px, 0) scale(${s.toFixed(3)})`;
      item.style.zIndex = s > 1.35 ? "4" : s > 1.08 ? "2" : "1";
      item.classList.toggle("is-focused", s > 1.28);
    });

    if (needsMoreFrames || isHovering) {
      rafId = requestAnimationFrame(animateLoop);
    }
  }

  function startLoop() {
    if (rafId === null) {
      rafId = requestAnimationFrame(animateLoop);
    }
  }

  scroller.addEventListener("mouseenter", (e) => {
    if (!desktopMedia.matches) return;
    isHovering = true;
    pointerClientX = e.clientX;
    scroller.classList.add("is-active");
    startLoop();
  });

  scroller.addEventListener("mousemove", (e) => {
    if (!desktopMedia.matches) return;
    isHovering = true;
    pointerClientX = e.clientX;
    scroller.classList.add("is-active");
    startLoop();
  });

  scroller.addEventListener("mouseleave", () => {
    isHovering = false;
    pointerClientX = null;
    scroller.classList.remove("is-active");
    startLoop();
  });

  window.addEventListener("resize", () => {
    applyBaseSizing();
    if (!desktopMedia.matches) {
      isHovering = false;
      pointerClientX = null;
      currentGlowX = null;
      scroller.classList.remove("is-active");
      items.forEach((item, idx) => {
        currentScales[idx] = 1;
        targetScales[idx] = 1;
        currentShifts[idx] = 0;
        item.style.transform = "";
        item.style.zIndex = "";
        item.classList.remove("is-focused");
      });
      if (hasMobileScrolled) {
        syncMobileCenteredCaption();
      } else {
        centerMobileTrackOnMiddle();
        setDockCaption(getInitialCaptionTitle(), initialCaptionBio);
      }
      return;
    }
    if (!isHovering) {
      setDockCaption(getInitialCaptionTitle(), initialCaptionBio);
    }
    startLoop();
  }, { passive: true });

  applyBaseSizing();
  centerMobileTrackOnMiddle();
  setDockCaption(getInitialCaptionTitle(), initialCaptionBio);
}

initHeroWatchDock();

