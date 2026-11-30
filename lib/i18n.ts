// Orvian — ভাষা (i18n): বাংলা (ডিফল্ট) ও English।
// UI স্ট্রিং শুধু এখানে থাকে। ব্যবহারকারীর লেখা ডেটা (দোকান/পণ্য/
// ক্যাটাগরির নাম, বিবরণ, ঠিকানা, ফোন, TrxID, অর্ডার নম্বর, স্লাগ)
// কখনো অনুবাদ করা হয় না — সেগুলো যেমন লেখা হয়েছে, তেমনই দেখায়।
// ব্র্যান্ড নাম "Orvian" দুই ভাষাতেই এক। সার্ভার অ্যাকশনের বার্তা:
// বাংলা বার্তাই চাবি (lib/action-i18n.ts-এর tr() ব্যবহার করে)।

export type Lang = "bn" | "en";

export const LANG_COOKIE = "orvian-lang";
export const DEFAULT_LANG: Lang = "bn";

export function parseLang(v: string | undefined | null): Lang {
  return v === "en" ? "en" : "bn";
}

// সংখ্যা: বাংলায় বাংলা ডিজিট (কমাসহ), English-এ পশ্চিমা ডিজিট (কমাসহ)।
export function numFor(lang: Lang, n: number | string): string {
  const s = String(n);
  const m = /^(-?[\d,]+)(\.(\d+))?$/.exec(s);
  if (!m) {
    return lang === "bn"
      ? s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])
      : s;
  }
  const intVal = Number(m[1].replace(/,/g, ""));
  const frac = m[3] ?? "";
  if (lang === "bn") {
    const intBn = intVal.toLocaleString("bn-BD");
    return frac
      ? `${intBn}.${frac.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])}`
      : intBn;
  }
  const intEn = intVal.toLocaleString("en-US");
  return frac ? `${intEn}.${frac}` : intEn;
}

// টাকা: "৳" + ভাষা অনুযায়ী সংখ্যা।
export function takaFor(lang: Lang, n: number): string {
  return "৳" + numFor(lang, n);
}

// তারিখ (ঢাকা সময়): "2026-11-30" → "৩০ নভেম্বর ২০২৬" / "30 November 2026"।
export function dateFor(lang: Lang, iso: string): string {
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// বাংলা গণনা-শব্দ "টি": বাংলায় সংখ্যার পরে "টি" বসে ("৫টি পণ্য"),
// English-এ কিছুই বসে না ("5 products")।
export function numUnit(lang: Lang, n: number | string): string {
  return lang === "bn" ? numFor(lang, n) + "টি" : numFor(lang, n);
}

// প্ল্যানের নাম: ডেটাবেসে বাংলায় জমা থাকে — দেখানোর সময় অনুবাদ।
const PLANS_EN: Record<string, string> = {
  "বেসিক": "Basic",
  "স্ট্যান্ডার্ড": "Standard",
  "প্রিমিয়াম": "Premium",
};
export function planFor(lang: Lang, plan: string): string {
  return lang === "en" ? (PLANS_EN[plan] ?? plan) : plan;
}

// অর্ডারের অবস্থা: কোড English, লেবেল ভাষা অনুযায়ী।
const ORDER_STATUS: Record<string, [string, string]> = {
  pending: ["অপেক্ষমাণ", "Pending"],
  confirmed: ["নিশ্চিত", "Confirmed"],
  shipped: ["পাঠানো হয়েছে", "Shipped"],
  delivered: ["ডেলিভারি সম্পন্ন", "Delivered"],
  cancelled: ["বাতিল", "Cancelled"],
};
export function orderStatusFor(lang: Lang, status: string): string {
  const v = ORDER_STATUS[status];
  return v ? (lang === "en" ? v[1] : v[0]) : status;
}

// পেমেন্টের মাধ্যম: কোড English, লেবেল ভাষা অনুযায়ী।
const PAYMENT_METHODS: Record<string, [string, string]> = {
  cod: ["ক্যাশ অন ডেলিভারি", "Cash on delivery"],
  bkash: ["বিকাশ", "bKash"],
};
export function paymentMethodFor(lang: Lang, method: string): string {
  const v = PAYMENT_METHODS[method];
  return v ? (lang === "en" ? v[1] : v[0]) : method;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface SimpleItem {
  title: string;
  text: string;
}

export interface StepItem {
  lead: string;
  text: string;
}

export interface PricingTier {
  name: string;
  desc: string;
  fee: number;
  features: string[];
}

export interface Dict {
  meta: { title: string; description: string };
  nav: {
    home: string;
    stores: string;
    track: string;
    superAdmin: string;
    storeAdmin: string;
    login: string;
    logout: string;
    menuOpen: string;
    menuClose: string;
    mainMenu: string;
  };
  common: {
    loading: string;
    home: string;
    stores: string;
    footer: string;
    cancel: string;
    edit: string;
    del: string;
    save: string;
    subtotal: string;
    deliveryCharge: string;
    grandTotal: string;
    thProduct: string;
    thPrice: string;
    thQty: string;
    thTotal: string;
    outOfStock: string;
    inStock: string;
    products: string;
    orders: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroText: string;
    ctaStores: string;
    ctaLogin: string;
    previewLabel: string;
    previewRows: { left: string; right: string }[];
    stats: { stores: string; products: string; orders: string };
    featuresTitle: string;
    features: SimpleItem[];
    stepsTitle: string;
    steps: StepItem[];
    showcaseTitle: string;
    showcaseEmptyTitle: string;
    showcaseEmptyText: string;
    goToStore: string;
    storeFallback: string;
    greatFor: string;
    pricingTitle: string;
    pricingTiers: PricingTier[];
    perMonth: string;
    pricingHonesty: string;
    faqTitle: string;
    faq: FaqItem[];
    ctaTitle: string;
    ctaText: string;
  };
  login: {
    crumbCurrent: string;
    title: string;
    sub: string;
    username: string;
    usernamePh: string;
    password: string;
    passwordPh: string;
    submit: string;
    help: string;
    errors: Record<string, string>;
  };
  storesPage: {
    crumbCurrent: string;
    title: string;
    sub: string;
    emptyTitle: string;
    emptyText: string;
  };
  track: {
    crumbCurrent: string;
    title: string;
    sub: string;
    orderNo: string;
    orderNoPh: string;
    phone: string;
    phonePh: string;
    error: string;
    submit: string;
  };
  orderPage: {
    crumbCurrent: string;
    titlePrefix: string;
    notFoundTitle: string;
    notFoundText: string;
    notFoundEnd: string;
    tryAgain: string;
    statusTitle: string;
    storeLabel: string;
    dateLabel: string;
    customerTitle: string;
    paymentTitle: string;
    itemsTitle: string;
    trackAnother: string;
  };
  storefront: {
    categoriesAria: string;
    allProducts: string;
    emptyTitle: string;
    emptyText: string;
    noDescription: string;
    addToCart: string;
    added: string;
    addedToast: (name: string) => string;
    details: string;
    cartTitle: string;
    cartEmpty: string;
    decrease: string;
    increase: string;
    checkout: string;
  };
  checkout: {
    crumbCurrent: string;
    title: string;
    sub: string;
    emptyTitle: string;
    emptyLink: string;
    infoTitle: string;
    nameLabel: string;
    namePh: string;
    phoneLabel: string;
    phonePh: string;
    addressLabel: string;
    addressPh: string;
    methodLabel: string;
    bkashNoticeTitle: string;
    bkashNoticeText: (number: string) => string;
    bkashNumberFallback: string;
    trxLabel: string;
    trxPh: string;
    cartEmptyError: string;
    submitBusy: string;
    submit: string;
    summaryTitle: string;
  };
  productPage: {
    categoryLabel: string;
    storeLabel: string;
    noDescription: string;
    backToStore: string;
    deliveryNote: string;
    relatedTitle: string;
    detailsLink: string;
  };
  superAdmin: {
    crumbCurrent: string;
    title: string;
    sub: string;
    loggedInAs: string;
    monthlyIncome: string;
    expiryTitle: string;
    expiryText: string;
    expiryLabel: string;
    daysLeft: (n: string) => string;
    formTitleNew: string;
    formTitleEdit: string;
    storeName: string;
    storeNamePh: string;
    slug: string;
    slugPh: string;
    slugHint: string;
    phone: string;
    phonePh: string;
    bkashNumber: string;
    deliveryCharge: string;
    plan: string;
    monthlyFee: string;
    expiryDate: string;
    address: string;
    addressPh: string;
    description: string;
    descriptionPh: string;
    adminUsername: string;
    adminUsernamePh: string;
    adminPassword: string;
    adminPasswordPh: string;
    submitNew: string;
    submitEdit: string;
    allStores: string;
    emptyTitle: string;
    emptyText: string;
    thStore: string;
    thSlug: string;
    thPlan: string;
    thMonthlyFee: string;
    thExpiry: string;
    thStatus: string;
    thActions: string;
    statusActive: string;
    statusSuspended: string;
    expired: string;
    suspend: string;
    activate: string;
    deleteConfirm: (name: string) => string;
    saveFail: string;
    toggleFail: string;
    deleteFail: string;
    createdFallback: string;
    updatedFallback: string;
    deletedMsg: string;
  };
  storeAdmin: {
    crumbCurrent: string;
    panelLabel: string;
    loggedInAs: string;
    viewStore: string;
    noStore: string;
    totalOrders: string;
    pendingOrders: string;
    totalSales: string;
    tabProducts: string;
    tabCategories: string;
    tabOrders: string;
    tabSettings: string;
    tabsAria: string;
    productFormNew: string;
    productFormEdit: string;
    productName: string;
    productNamePh: string;
    category: string;
    noCategory: string;
    price: string;
    stock: string;
    imageUrl: string;
    imageUrlPh: string;
    description: string;
    descriptionPh: string;
    productSubmitNew: string;
    productSubmitEdit: string;
    allProducts: string;
    productsEmptyTitle: string;
    productsEmptyText: string;
    thProduct: string;
    thCategory: string;
    thPrice: string;
    thStock: string;
    thActions: string;
    deleteProductConfirm: (name: string) => string;
    categoryFormTitle: string;
    categoryName: string;
    categoryNamePh: string;
    categorySubmit: string;
    allCategories: string;
    categoriesEmptyTitle: string;
    categoriesEmptyText: string;
    thName: string;
    thProducts: string;
    deleteCategoryConfirm: (name: string) => string;
    ordersTitle: string;
    ordersEmptyTitle: string;
    ordersEmptyText: string;
    thOrderNo: string;
    thCustomer: string;
    thProductsCol: string;
    thTotal: string;
    thPayment: string;
    thStatus: string;
    statusAria: (orderNo: string) => string;
    settingsTitle: string;
    storeName: string;
    phone: string;
    phonePh: string;
    bkashNumber: string;
    bkashHint: string;
    deliveryCharge: string;
    address: string;
    addressPh: string;
    storeDescriptionPh: string;
    urlLabel: string;
    planLabel: string;
    feeLabel: string;
    settingsSubmit: string;
    saveProductFail: string;
    deleteProductFail: string;
    saveCategoryFail: string;
    deleteCategoryFail: string;
    orderStatusFail: string;
    settingsFail: string;
    productSavedFallback: string;
    productDeletedMsg: string;
    categoryAddedFallback: string;
    categoryDeletedMsg: string;
    orderStatusFallback: string;
    settingsSavedFallback: string;
  };
  // সার্ভার অ্যাকশনের বার্তা: বাংলা বার্তাই চাবি। বাংলায় মানচিত্র খালি —
  // চাবিই বার্তা; English-এ অনুবাদ থাকে।
  actionErrors: Record<string, string>;
}

const bn: Dict = {
  meta: {
    title: "Orvian — প্রত্যেক দোকানের নিজের অনলাইন দোকান",
    description:
      "প্রত্যেক দোকানের নিজের অনলাইন দোকান — পণ্য, অর্ডার, ক্যাশ অন ডেলিভারি ও বিকাশ পেমেন্ট, এক জায়গায়।",
  },
  nav: {
    home: "হোম",
    stores: "দোকানগুলো",
    track: "অর্ডার ট্র্যাক",
    superAdmin: "সুপার অ্যাডমিন",
    storeAdmin: "স্টোর অ্যাডমিন",
    login: "লগইন",
    logout: "লগআউট",
    menuOpen: "মেনু খুলুন",
    menuClose: "মেনু বন্ধ করুন",
    mainMenu: "প্রধান মেনু",
  },
  common: {
    loading: "লোড হচ্ছে…",
    home: "হোম",
    stores: "দোকানগুলো",
    footer: "Orvian — প্রত্যেক দোকানের নিজের অনলাইন দোকান",
    cancel: "বাতিল",
    edit: "সম্পাদনা",
    del: "মুছুন",
    save: "সংরক্ষণ করুন",
    subtotal: "পণ্যের মোট",
    deliveryCharge: "ডেলিভারি চার্জ",
    grandTotal: "সর্বমোট",
    thProduct: "পণ্য",
    thPrice: "দাম",
    thQty: "পরিমাণ",
    thTotal: "মোট",
    outOfStock: "স্টক নেই",
    inStock: "স্টকে আছে",
    products: "পণ্য",
    orders: "অর্ডার",
  },
  home: {
    kicker: "সিঙ্গেল-স্টোর ইকমার্স SaaS",
    heroTitle: "প্রত্যেক দোকানের নিজের অনলাইন দোকান",
    heroText:
      "Orvian-এ আপনার দোকানের নিজের ঠিকানা, নিজের পণ্য, নিজের অর্ডার — ক্যাশ অন ডেলিভারি ও বিকাশ পেমেন্টসহ। কোনো মার্কেটপ্লেস নয়, আপনার দোকানই আপনার।",
    ctaStores: "দোকান দেখুন",
    ctaLogin: "লগইন",
    previewLabel: "এক নজরে",
    previewRows: [
      { left: "পণ্য যোগ করুন", right: "সহজ ফরমে" },
      { left: "অর্ডার পান", right: "সরাসরি প্যানেলে" },
      { left: "পেমেন্ট নিন", right: "বিকাশ বা ক্যাশে" },
    ],
    stats: { stores: "দোকান", products: "পণ্য", orders: "অর্ডার" },
    featuresTitle: "যা যা পাবেন",
    features: [
      {
        title: "নিজের দোকান",
        text: "আপনার দোকানের নিজের ঠিকানা — /store/আপনার-দোকান। নিজের নাম, বিবরণ ও ডেলিভারি চার্জ।",
      },
      {
        title: "পণ্য ব্যবস্থাপনা",
        text: "ক্যাটাগরি, দাম, স্টক ও ছবিসহ পণ্য যোগ করুন; স্টক শেষ হলে পণ্য নিজে থেকেই ‘স্টক নেই’ দেখায়।",
      },
      {
        title: "অর্ডার ব্যবস্থাপনা",
        text: "অর্ডার এলে প্যানেলেই দেখুন, অবস্থা বদলান — অপেক্ষমাণ থেকে ডেলিভারি সম্পন্ন পর্যন্ত।",
      },
      {
        title: "বিকাশ ও ক্যাশ অন ডেলিভারি",
        text: "ক্রেতা বিকাশে পাঠিয়ে TrxID দেন, অথবা পণ্য হাতে পেয়ে নগদে দেন — দুটোই চলে।",
      },
    ],
    stepsTitle: "কীভাবে শুরু করবেন",
    steps: [
      {
        lead: "দোকান খুলুন",
        text: "সুপার অ্যাডমিনের সাথে যোগাযোগ করে আপনার দোকান তৈরি করুন ও স্টোর অ্যাডমিন লগইন নিন।",
      },
      {
        lead: "পণ্য যোগ করুন",
        text: "স্টোর অ্যাডমিন প্যানেলে ক্যাটাগরি বানিয়ে পণ্য, দাম ও স্টক যোগ করুন।",
      },
      {
        lead: "অর্ডার পান",
        text: "ক্রেতারা আপনার দোকান থেকে অর্ডার করবেন — আপনি প্যানেলে দেখে ডেলিভারি দেবেন।",
      },
    ],
    showcaseTitle: "আমাদের দোকানগুলো",
    showcaseEmptyTitle: "এখনো কোনো দোকান খোলা হয়নি",
    showcaseEmptyText: "প্রথম দোকানটি শীঘ্রই আসছে — পরে আবার দেখুন।",
    goToStore: "দোকানে যান →",
    storeFallback: "অনলাইন দোকান",
    greatFor: "এখানে আছে",
    pricingTitle: "প্রাইসিং",
    pricingTiers: [
      {
        name: "বেসিক",
        desc: "ছোট দোকানের শুরু করার জন্য",
        fee: 500,
        features: ["৫০টি পণ্য", "অর্ডার ব্যবস্থাপনা", "ক্যাশ অন ডেলিভারি"],
      },
      {
        name: "স্ট্যান্ডার্ড",
        desc: "চলমান দোকানের জন্য সবচেয়ে জনপ্রিয়",
        fee: 1000,
        features: ["সীমাহীন পণ্য", "বিকাশ পেমেন্ট যাচাই", "ক্যাটাগরি ও স্টক ব্যবস্থাপনা"],
      },
      {
        name: "প্রিমিয়াম",
        desc: "বড় দোকান ও বেশি অর্ডারের জন্য",
        fee: 2000,
        features: ["স্ট্যান্ডার্ডের সবকিছু", "অগ্রাধিকার সহায়তা", "বিক্রির প্রতিবেদন"],
      },
    ],
    perMonth: "/ মাস",
    pricingHonesty:
      "প্রাইসিং শীঘ্রই চূড়ান্ত হবে — উপরের অঙ্কগুলো আপাতত পরিকল্পনা হিসেবে দেখানো হয়েছে।",
    faqTitle: "সচরাচর জিজ্ঞাসা",
    faq: [
      {
        q: "নিজের দোকান কীভাবে খুলবো?",
        a: "সুপার অ্যাডমিনের সাথে যোগাযোগ করুন — তিনি আপনার দোকান তৈরি করে স্টোর অ্যাডমিন লগইন দেবেন। লগইন করে স্টোর অ্যাডমিন প্যানেল থেকে পণ্য, ক্যাটাগরি ও অর্ডার পরিচালনা করতে পারবেন।",
      },
      {
        q: "বিকাশ পেমেন্ট কীভাবে যাচাই হয়?",
        a: "ক্রেতা দোকানের বিকাশ নম্বরে টাকা পাঠিয়ে TrxID জমা দেন। দোকানের অ্যাডমিন TrxID মিলিয়ে অর্ডারটি নিশ্চিত করেন। মার্চেন্ট অ্যাকাউন্ট নেই বলে স্বয়ংক্রিয় যাচাই হয় না।",
      },
      {
        q: "ক্যাশ অন ডেলিভারি আছে কি?",
        a: "হ্যাঁ। চেকআউটের সময় ক্যাশ অন ডেলিভারি বেছে নিলে পণ্য হাতে পেয়ে টাকা দিতে পারবেন। ডেলিভারি চার্জ প্রতিটি দোকান নিজে নির্ধারণ করে।",
      },
      {
        q: "পণ্যের ছবি কীভাবে দেবো?",
        a: "স্টোর অ্যাডমিন প্যানেলে পণ্য যোগ বা সম্পাদনার সময় ছবির লিংক (image URL) দিন। ছবি না দিলেও পণ্য দেখা যাবে — তখন একটি সাধারণ বাক্সের আইকন দেখানো হয়।",
      },
      {
        q: "অর্ডার ট্র্যাক করবো কীভাবে?",
        a: "অর্ডারের সময় পাওয়া অর্ডার নম্বর ও আপনার ফোন নম্বর দিয়ে ‘অর্ডার ট্র্যাক’ পেজে দেখতে পারবেন — অর্ডারটি অপেক্ষমাণ, নিশ্চিত, পাঠানো হয়েছে, নাকি ডেলিভারি সম্পন্ন হয়েছে।",
      },
      {
        q: "সাবস্ক্রিপশন ফি কীভাবে দেবো?",
        a: "প্রতিটি দোকানের মাসিক ফি তার প্ল্যান অনুযায়ী নির্ধারিত হয়। মেয়াদ শেষের আগে সুপার অ্যাডমিনের সাথে যোগাযোগ করে ফি পরিশোধ করলে দোকান চালু থাকে।",
      },
    ],
    ctaTitle: "আপনার দোকান অনলাইনে আনতে প্রস্তুত?",
    ctaText: "আজই দোকান খুলুন — পণ্য যোগ করুন, অর্ডার পান, আর বিকাশ বা ক্যাশে পেমেন্ট নিন।",
  },
  login: {
    crumbCurrent: "লগইন",
    title: "লগইন করুন",
    sub: "সুপার অ্যাডমিন বা স্টোর অ্যাডমিন — আপনার ইউজারনেম ও পাসওয়ার্ড দিন।",
    username: "ইউজারনেম",
    usernamePh: "ইউজারনেম",
    password: "পাসওয়ার্ড",
    passwordPh: "পাসওয়ার্ড",
    submit: "লগইন",
    help: "লগইন করতে সমস্যা হলে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।",
    errors: {},
  },
  storesPage: {
    crumbCurrent: "দোকানগুলো",
    title: "আমাদের দোকানগুলো",
    sub: "পছন্দের দোকানে ঢুকে পণ্য দেখুন ও অর্ডার করুন।",
    emptyTitle: "এখনো কোনো দোকান খোলা হয়নি",
    emptyText: "প্রথম দোকানটি শীঘ্রই আসছে — পরে আবার দেখুন।",
  },
  track: {
    crumbCurrent: "অর্ডার ট্র্যাক",
    title: "অর্ডার ট্র্যাক করুন",
    sub: "অর্ডারের সময় পাওয়া অর্ডার নম্বর ও আপনার ফোন নম্বর দিন।",
    orderNo: "অর্ডার নম্বর",
    orderNoPh: "যেমন: ORD-AB12CD",
    phone: "ফোন নম্বর",
    phonePh: "অর্ডারের সময় দেওয়া ফোন নম্বর",
    error: "অর্ডার নম্বর ও ফোন নম্বর দুটোই দিন।",
    submit: "অর্ডার দেখুন",
  },
  orderPage: {
    crumbCurrent: "অর্ডার",
    titlePrefix: "অর্ডার",
    notFoundTitle: "অর্ডার পাওয়া যায়নি",
    notFoundText: "অর্ডার নম্বর ও ফোন নম্বর ঠিক আছে কি না দেখুন, অথবা",
    notFoundEnd: "।",
    tryAgain: "আবার চেষ্টা করুন",
    statusTitle: "অর্ডারের অবস্থা",
    storeLabel: "দোকান",
    dateLabel: "তারিখ",
    customerTitle: "ক্রেতা",
    paymentTitle: "পেমেন্ট",
    itemsTitle: "অর্ডারের পণ্য",
    trackAnother: "আরেকটি অর্ডার ট্র্যাক করুন",
  },
  storefront: {
    categoriesAria: "ক্যাটাগরি",
    allProducts: "সব পণ্য",
    emptyTitle: "এই ক্যাটাগরিতে এখনো কোনো পণ্য নেই",
    emptyText: "অন্য ক্যাটাগরি দেখুন, অথবা পরে আবার আসুন।",
    noDescription: "—",
    addToCart: "কার্টে যোগ করুন",
    added: "যোগ হয়েছে",
    addedToast: (name: string) => `“${name}” কার্টে যোগ হয়েছে।`,
    details: "বিস্তারিত",
    cartTitle: "আপনার কার্ট",
    cartEmpty: "কার্ট খালি — উপরে থেকে পণ্য যোগ করুন।",
    decrease: "কমান",
    increase: "বাড়ান",
    checkout: "চেকআউট করুন",
  },
  checkout: {
    crumbCurrent: "চেকআউট",
    title: "চেকআউট",
    sub: "আপনার তথ্য দিন — অর্ডারটি দোকানে পৌঁছে যাবে।",
    emptyTitle: "কার্ট খালি",
    emptyLink: "দোকানে ফিরে পণ্য যোগ করুন",
    infoTitle: "আপনার তথ্য",
    nameLabel: "নাম",
    namePh: "আপনার নাম",
    phoneLabel: "ফোন নম্বর",
    phonePh: "০১XXXXXXXXX",
    addressLabel: "ঠিকানা",
    addressPh: "ডেলিভারির ঠিকানা",
    methodLabel: "পেমেন্টের মাধ্যম",
    bkashNoticeTitle: "বিকাশে পেমেন্ট",
    bkashNoticeText: (number: string) =>
      `দোকানের বিকাশ নম্বরে (${number}) টাকা পাঠিয়ে নিচে TrxID দিন। দোকানের অ্যাডমিন TrxID মিলিয়ে অর্ডারটি নিশ্চিত করবেন।`,
    bkashNumberFallback: "দোকানের পেজে দেখুন",
    trxLabel: "বিকাশ TrxID",
    trxPh: "যেমন: 9HX7K2LMNP",
    cartEmptyError: "কার্ট খালি — প্রথমে পণ্য যোগ করুন।",
    submitBusy: "অর্ডার করা হচ্ছে…",
    submit: "অর্ডার করুন",
    summaryTitle: "অর্ডারের বিবরণ",
  },
  productPage: {
    categoryLabel: "ক্যাটাগরি",
    storeLabel: "দোকান",
    noDescription: "এই পণ্যের বিবরণ দেওয়া হয়নি।",
    backToStore: "দোকানে ফিরুন",
    deliveryNote: "ক্যাশ অন ডেলিভারি ও বিকাশ — দুটোই চলে।",
    relatedTitle: "একই ক্যাটাগরির আরও পণ্য",
    detailsLink: "বিস্তারিত দেখুন →",
  },
  superAdmin: {
    crumbCurrent: "সুপার অ্যাডমিন",
    title: "সুপার অ্যাডমিন প্যানেল",
    sub: "সব দোকান পরিচালনা করুন",
    loggedInAs: "লগইন করেছেন",
    monthlyIncome: "মাসিক আয়",
    expiryTitle: "মেয়াদ শেষ হতে চলেছে",
    expiryText: "নিচের দোকানগুলোর মেয়াদ ১৫ দিনের মধ্যে শেষ হচ্ছে।",
    expiryLabel: "মেয়াদ",
    daysLeft: (n: string) => `আর ${n} দিন`,
    formTitleNew: "নতুন দোকান যোগ করুন",
    formTitleEdit: "দোকান সম্পাদনা",
    storeName: "দোকানের নাম",
    storeNamePh: "যেমন: রহিম স্টোর",
    slug: "স্লাগ (ইংরেজি, ঠিকানায় ব্যবহৃত হবে)",
    slugPh: "যেমন: rahim-store (খালি রাখলে নাম থেকে বানানো হবে)",
    slugHint: "শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও - চলবে।",
    phone: "ফোন",
    phonePh: "০১XXXXXXXXX",
    bkashNumber: "বিকাশ নম্বর",
    deliveryCharge: "ডেলিভারি চার্জ (টাকা)",
    plan: "প্ল্যান",
    monthlyFee: "মাসিক ফি (টাকা)",
    expiryDate: "মেয়াদ শেষের তারিখ",
    address: "ঠিকানা",
    addressPh: "দোকানের ঠিকানা",
    description: "বিবরণ",
    descriptionPh: "দোকান সম্পর্কে সংক্ষেপে",
    adminUsername: "স্টোর অ্যাডমিন ইউজারনেম",
    adminUsernamePh: "কমপক্ষে ৩ অক্ষর",
    adminPassword: "স্টোর অ্যাডমিন পাসওয়ার্ড",
    adminPasswordPh: "কমপক্ষে ৮ অক্ষর",
    submitNew: "দোকান তৈরি করুন",
    submitEdit: "আপডেট করুন",
    allStores: "সব দোকান",
    emptyTitle: "এখনো কোনো দোকান নেই",
    emptyText: "উপরে থেকে প্রথম দোকানটি যোগ করুন।",
    thStore: "দোকান",
    thSlug: "স্লাগ",
    thPlan: "প্ল্যান",
    thMonthlyFee: "মাসিক ফি",
    thExpiry: "মেয়াদ",
    thStatus: "অবস্থা",
    thActions: "কাজ",
    statusActive: "চালু",
    statusSuspended: "বন্ধ",
    expired: "মেয়াদ শেষ",
    suspend: "বন্ধ করুন",
    activate: "চালু করুন",
    deleteConfirm: (name: string) =>
      `“${name}” দোকানটি মুছে ফেলবেন? এর সব পণ্য, অর্ডার ও লগইনও মুছে যাবে।`,
    saveFail: "দোকান সংরক্ষণ করা যায়নি।",
    toggleFail: "অবস্থা বদলানো যায়নি।",
    deleteFail: "দোকান মোছা যায়নি।",
    createdFallback: "দোকান তৈরি হয়েছে।",
    updatedFallback: "দোকান আপডেট হয়েছে।",
    deletedMsg: "দোকান মুছে ফেলা হয়েছে।",
  },
  storeAdmin: {
    crumbCurrent: "স্টোর অ্যাডমিন",
    panelLabel: "স্টোর অ্যাডমিন প্যানেল",
    loggedInAs: "লগইন করেছেন",
    viewStore: "দোকানটি দেখুন",
    noStore: "দোকান পাওয়া যায়নি। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।",
    totalOrders: "মোট অর্ডার",
    pendingOrders: "অপেক্ষমাণ অর্ডার",
    totalSales: "মোট বিক্রি (বাতিল ছাড়া)",
    tabProducts: "পণ্য",
    tabCategories: "ক্যাটাগরি",
    tabOrders: "অর্ডার",
    tabSettings: "সেটিংস",
    tabsAria: "স্টোর অ্যাডমিন ট্যাব",
    productFormNew: "নতুন পণ্য যোগ করুন",
    productFormEdit: "পণ্য সম্পাদনা",
    productName: "পণ্যের নাম",
    productNamePh: "যেমন: পাঞ্জাবি",
    category: "ক্যাটাগরি",
    noCategory: "ক্যাটাগরি ছাড়া",
    price: "দাম (টাকা)",
    stock: "স্টক (টি)",
    imageUrl: "ছবির লিংক (image URL)",
    imageUrlPh: "https://… (না দিলেও চলবে)",
    description: "বিবরণ",
    descriptionPh: "পণ্য সম্পর্কে সংক্ষেপে",
    productSubmitNew: "পণ্য যোগ করুন",
    productSubmitEdit: "আপডেট করুন",
    allProducts: "সব পণ্য",
    productsEmptyTitle: "এখনো কোনো পণ্য নেই",
    productsEmptyText: "উপরে থেকে প্রথম পণ্যটি যোগ করুন।",
    thProduct: "পণ্য",
    thCategory: "ক্যাটাগরি",
    thPrice: "দাম",
    thStock: "স্টক",
    thActions: "কাজ",
    deleteProductConfirm: (name: string) => `“${name}” পণ্যটি মুছে ফেলবেন?`,
    categoryFormTitle: "নতুন ক্যাটাগরি",
    categoryName: "ক্যাটাগরির নাম",
    categoryNamePh: "যেমন: পোশাক",
    categorySubmit: "ক্যাটাগরি যোগ করুন",
    allCategories: "সব ক্যাটাগরি",
    categoriesEmptyTitle: "এখনো কোনো ক্যাটাগরি নেই",
    categoriesEmptyText: "উপরে থেকে প্রথম ক্যাটাগরিটি যোগ করুন।",
    thName: "নাম",
    thProducts: "পণ্য",
    deleteCategoryConfirm: (name: string) =>
      `“${name}” ক্যাটাগরিটি মুছে ফেলবেন? এর পণ্যগুলো ক্যাটাগরিহীন হয়ে যাবে।`,
    ordersTitle: "সব অর্ডার",
    ordersEmptyTitle: "এখনো কোনো অর্ডার আসেনি",
    ordersEmptyText: "ক্রেতারা অর্ডার করলে এখানে দেখা যাবে।",
    thOrderNo: "অর্ডার নম্বর",
    thCustomer: "ক্রেতা",
    thProductsCol: "পণ্য",
    thTotal: "মোট",
    thPayment: "পেমেন্ট",
    thStatus: "অবস্থা",
    statusAria: (orderNo: string) => `অর্ডার ${orderNo}-এর অবস্থা`,
    settingsTitle: "দোকানের সেটিংস",
    storeName: "দোকানের নাম",
    phone: "ফোন",
    phonePh: "০১XXXXXXXXX",
    bkashNumber: "বিকাশ নম্বর",
    bkashHint: "ক্রেতারা এই নম্বরে বিকাশ করবেন।",
    deliveryCharge: "ডেলিভারি চার্জ (টাকা)",
    address: "ঠিকানা",
    addressPh: "দোকানের ঠিকানা",
    storeDescriptionPh: "দোকান সম্পর্কে সংক্ষেপে",
    urlLabel: "দোকানের ঠিকানা (স্লাগ):",
    planLabel: "প্ল্যান:",
    feeLabel: "মাসিক ফি:",
    settingsSubmit: "সংরক্ষণ করুন",
    saveProductFail: "পণ্য সংরক্ষণ করা যায়নি।",
    deleteProductFail: "পণ্য মোছা যায়নি।",
    saveCategoryFail: "ক্যাটাগরি সংরক্ষণ করা যায়নি।",
    deleteCategoryFail: "ক্যাটাগরি মোছা যায়নি।",
    orderStatusFail: "অর্ডারের অবস্থা বদলানো যায়নি।",
    settingsFail: "সেটিংস সংরক্ষণ করা যায়নি।",
    productSavedFallback: "পণ্য সংরক্ষণ হয়েছে।",
    productDeletedMsg: "পণ্য মুছে ফেলা হয়েছে।",
    categoryAddedFallback: "ক্যাটাগরি যোগ হয়েছে।",
    categoryDeletedMsg: "ক্যাটাগরি মুছে ফেলা হয়েছে।",
    orderStatusFallback: "অর্ডারের অবস্থা আপডেট হয়েছে।",
    settingsSavedFallback: "দোকানের তথ্য আপডেট হয়েছে।",
  },
  actionErrors: {},
};

const en: Dict = {
  meta: {
    title: "Orvian — Every shop's own online store",
    description:
      "Every shop's own online store — products, orders, cash on delivery and bKash payments, all in one place.",
  },
  nav: {
    home: "Home",
    stores: "Stores",
    track: "Track order",
    superAdmin: "Super Admin",
    storeAdmin: "Store Admin",
    login: "Log in",
    logout: "Log out",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    mainMenu: "Main menu",
  },
  common: {
    loading: "Loading…",
    home: "Home",
    stores: "Stores",
    footer: "Orvian — Every shop's own online store",
    cancel: "Cancel",
    edit: "Edit",
    del: "Delete",
    save: "Save",
    subtotal: "Items total",
    deliveryCharge: "Delivery charge",
    grandTotal: "Grand total",
    thProduct: "Product",
    thPrice: "Price",
    thQty: "Qty",
    thTotal: "Total",
    outOfStock: "Out of stock",
    inStock: "In stock",
    products: "Products",
    orders: "Orders",
  },
  home: {
    kicker: "Single-store ecommerce SaaS",
    heroTitle: "Every shop gets its own online store",
    heroText:
      "On Orvian, your shop gets its own address, its own products, its own orders — with cash on delivery and bKash payments. Not a marketplace; your shop is yours.",
    ctaStores: "Browse stores",
    ctaLogin: "Log in",
    previewLabel: "At a glance",
    previewRows: [
      { left: "Add products", right: "With a simple form" },
      { left: "Receive orders", right: "Straight in your panel" },
      { left: "Get paid", right: "By bKash or cash" },
    ],
    stats: { stores: "Stores", products: "Products", orders: "Orders" },
    featuresTitle: "What you get",
    features: [
      {
        title: "Your own store",
        text: "Your shop's own address — /store/your-shop. Your own name, description and delivery charge.",
      },
      {
        title: "Product management",
        text: "Add products with category, price, stock and photo; when stock runs out, the product shows 'Out of stock' on its own.",
      },
      {
        title: "Order management",
        text: "See orders as they arrive in the panel and change their status — from pending to delivered.",
      },
      {
        title: "bKash & cash on delivery",
        text: "Customers send bKash payments with a TrxID, or pay in cash when the product arrives — both work.",
      },
    ],
    stepsTitle: "How to get started",
    steps: [
      {
        lead: "Open your store",
        text: "Contact the Super Admin to create your store and get your Store Admin login.",
      },
      {
        lead: "Add products",
        text: "Create categories in the Store Admin panel, then add products, prices and stock.",
      },
      {
        lead: "Receive orders",
        text: "Customers order from your store — you see them in the panel and deliver.",
      },
    ],
    showcaseTitle: "Our stores",
    showcaseEmptyTitle: "No store has opened yet",
    showcaseEmptyText: "The first store is coming soon — check back later.",
    goToStore: "Visit store →",
    storeFallback: "Online store",
    greatFor: "Great for",
    pricingTitle: "Pricing",
    pricingTiers: [
      {
        name: "Basic",
        desc: "For a small shop getting started",
        fee: 500,
        features: ["50 products", "Order management", "Cash on delivery"],
      },
      {
        name: "Standard",
        desc: "Most popular for running shops",
        fee: 1000,
        features: ["Unlimited products", "bKash payment verification", "Category & stock management"],
      },
      {
        name: "Premium",
        desc: "For large shops and many orders",
        fee: 2000,
        features: ["Everything in Standard", "Priority support", "Sales reports"],
      },
    ],
    perMonth: "/ month",
    pricingHonesty:
      "Pricing will be finalized soon — the figures above are shown as a plan for now.",
    faqTitle: "Frequently asked questions",
    faq: [
      {
        q: "How do I open my own store?",
        a: "Contact the Super Admin — they will create your store and give you a Store Admin login. After logging in, you can manage products, categories and orders from the Store Admin panel.",
      },
      {
        q: "How are bKash payments verified?",
        a: "The customer sends money to the store's bKash number and submits the TrxID. The store admin matches the TrxID and confirms the order. There is no merchant account, so verification is not automatic.",
      },
      {
        q: "Is cash on delivery available?",
        a: "Yes. Choose cash on delivery at checkout and pay when the product arrives. Each store sets its own delivery charge.",
      },
      {
        q: "How do I add a product photo?",
        a: "When adding or editing a product in the Store Admin panel, enter an image URL. A product without a photo still shows — with a plain box icon instead.",
      },
      {
        q: "How do I track my order?",
        a: "Use the order number you received when ordering and your phone number on the 'Track order' page — you will see whether the order is pending, confirmed, shipped or delivered.",
      },
      {
        q: "How do I pay the subscription fee?",
        a: "Each store's monthly fee depends on its plan. Pay the Super Admin before the expiry date to keep the store running.",
      },
    ],
    ctaTitle: "Ready to bring your shop online?",
    ctaText: "Open your store today — add products, receive orders, and get paid by bKash or cash.",
  },
  login: {
    crumbCurrent: "Log in",
    title: "Log in",
    sub: "Super Admin or Store Admin — enter your username and password.",
    username: "Username",
    usernamePh: "Username",
    password: "Password",
    passwordPh: "Password",
    submit: "Log in",
    help: "Having trouble logging in? Contact the Super Admin.",
    errors: {
      "ইউজারনেম ও পাসওয়ার্ড দুটোই দিন।": "Please enter both your username and password.",
      "সার্ভারে AUTH_SECRET সেট করা হয়নি — লগইন করা যাচ্ছে না।":
        "Login is not configured on the server (AUTH_SECRET is missing).",
      "ভুল ইউজারনেম বা পাসওয়ার্ড।": "Wrong username or password.",
      "এই দোকানটি বর্তমানে বন্ধ আছে। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।":
        "This store is currently suspended. Please contact the Super Admin.",
      "ডেটাবেসের সাথে সংযোগ করা যাচ্ছে না। পরে আবার চেষ্টা করুন।":
        "Cannot connect to the database. Please try again later.",
    },
  },
  storesPage: {
    crumbCurrent: "Stores",
    title: "Our stores",
    sub: "Step into a store you like, browse its products and order.",
    emptyTitle: "No store has opened yet",
    emptyText: "The first store is coming soon — check back later.",
  },
  track: {
    crumbCurrent: "Track order",
    title: "Track your order",
    sub: "Enter the order number you received when ordering and your phone number.",
    orderNo: "Order number",
    orderNoPh: "e.g. ORD-AB12CD",
    phone: "Phone number",
    phonePh: "The phone number given when ordering",
    error: "Please enter both the order number and the phone number.",
    submit: "View order",
  },
  orderPage: {
    crumbCurrent: "Order",
    titlePrefix: "Order",
    notFoundTitle: "Order not found",
    notFoundText: "Check that the order number and phone number are correct, or",
    notFoundEnd: ".",
    tryAgain: "try again",
    statusTitle: "Order status",
    storeLabel: "Store",
    dateLabel: "Date",
    customerTitle: "Customer",
    paymentTitle: "Payment",
    itemsTitle: "Items in this order",
    trackAnother: "Track another order",
  },
  storefront: {
    categoriesAria: "Categories",
    allProducts: "All products",
    emptyTitle: "No products in this category yet",
    emptyText: "Browse another category, or come back later.",
    noDescription: "—",
    addToCart: "Add to cart",
    added: "Added",
    addedToast: (name: string) => `“${name}” added to cart.`,
    details: "Details",
    cartTitle: "Your cart",
    cartEmpty: "Your cart is empty — add products from above.",
    decrease: "Decrease",
    increase: "Increase",
    checkout: "Checkout",
  },
  checkout: {
    crumbCurrent: "Checkout",
    title: "Checkout",
    sub: "Enter your details — your order will reach the store.",
    emptyTitle: "Your cart is empty",
    emptyLink: "Go back to the store and add products",
    infoTitle: "Your details",
    nameLabel: "Name",
    namePh: "Your name",
    phoneLabel: "Phone number",
    phonePh: "01XXXXXXXXX",
    addressLabel: "Address",
    addressPh: "Delivery address",
    methodLabel: "Payment method",
    bkashNoticeTitle: "Pay with bKash",
    bkashNoticeText: (number: string) =>
      `Send the payment to the shop's bKash number (${number}) and enter the TrxID below. The shop admin will match the TrxID and confirm your order.`,
    bkashNumberFallback: "see the store page",
    trxLabel: "bKash TrxID",
    trxPh: "e.g. 9HX7K2LMNP",
    cartEmptyError: "Your cart is empty — add products first.",
    submitBusy: "Placing your order…",
    submit: "Place order",
    summaryTitle: "Order summary",
  },
  productPage: {
    categoryLabel: "Category",
    storeLabel: "Store",
    noDescription: "No description given for this product.",
    backToStore: "Back to the store",
    deliveryNote: "Cash on delivery and bKash — both accepted.",
    relatedTitle: "More from this category",
    detailsLink: "View details →",
  },
  superAdmin: {
    crumbCurrent: "Super Admin",
    title: "Super Admin panel",
    sub: "Manage all stores",
    loggedInAs: "Logged in as",
    monthlyIncome: "Monthly income",
    expiryTitle: "Expiring soon",
    expiryText: "These stores expire within 15 days.",
    expiryLabel: "Expires",
    daysLeft: (n: string) => `${n} days left`,
    formTitleNew: "Add a new store",
    formTitleEdit: "Edit store",
    storeName: "Store name",
    storeNamePh: "e.g. Rahim Store",
    slug: "Slug (English, used in the address)",
    slugPh: "e.g. rahim-store (left blank, it is made from the name)",
    slugHint: "Only lowercase English letters, numbers and - are allowed.",
    phone: "Phone",
    phonePh: "01XXXXXXXXX",
    bkashNumber: "bKash number",
    deliveryCharge: "Delivery charge (taka)",
    plan: "Plan",
    monthlyFee: "Monthly fee (taka)",
    expiryDate: "Expiry date",
    address: "Address",
    addressPh: "Store address",
    description: "Description",
    descriptionPh: "Briefly about the store",
    adminUsername: "Store Admin username",
    adminUsernamePh: "At least 3 characters",
    adminPassword: "Store Admin password",
    adminPasswordPh: "At least 8 characters",
    submitNew: "Create store",
    submitEdit: "Update",
    allStores: "All stores",
    emptyTitle: "No stores yet",
    emptyText: "Add the first store from above.",
    thStore: "Store",
    thSlug: "Slug",
    thPlan: "Plan",
    thMonthlyFee: "Monthly fee",
    thExpiry: "Expiry",
    thStatus: "Status",
    thActions: "Actions",
    statusActive: "Active",
    statusSuspended: "Suspended",
    expired: "Expired",
    suspend: "Suspend",
    activate: "Activate",
    deleteConfirm: (name: string) =>
      `Delete the store “${name}”? All its products, orders and logins will be deleted too.`,
    saveFail: "Could not save the store.",
    toggleFail: "Could not change the status.",
    deleteFail: "Could not delete the store.",
    createdFallback: "Store created.",
    updatedFallback: "Store updated.",
    deletedMsg: "Store deleted.",
  },
  storeAdmin: {
    crumbCurrent: "Store Admin",
    panelLabel: "Store Admin panel",
    loggedInAs: "Logged in as",
    viewStore: "View your store",
    noStore: "Store not found. Please contact the Super Admin.",
    totalOrders: "Total orders",
    pendingOrders: "Pending orders",
    totalSales: "Total sales (excluding cancelled)",
    tabProducts: "Products",
    tabCategories: "Categories",
    tabOrders: "Orders",
    tabSettings: "Settings",
    tabsAria: "Store Admin tabs",
    productFormNew: "Add a new product",
    productFormEdit: "Edit product",
    productName: "Product name",
    productNamePh: "e.g. Panjabi",
    category: "Category",
    noCategory: "No category",
    price: "Price (taka)",
    stock: "Stock (pcs)",
    imageUrl: "Image link (image URL)",
    imageUrlPh: "https://… (optional)",
    description: "Description",
    descriptionPh: "Briefly about the product",
    productSubmitNew: "Add product",
    productSubmitEdit: "Update",
    allProducts: "All products",
    productsEmptyTitle: "No products yet",
    productsEmptyText: "Add the first product from above.",
    thProduct: "Product",
    thCategory: "Category",
    thPrice: "Price",
    thStock: "Stock",
    thActions: "Actions",
    deleteProductConfirm: (name: string) => `Delete the product “${name}”?`,
    categoryFormTitle: "New category",
    categoryName: "Category name",
    categoryNamePh: "e.g. Clothing",
    categorySubmit: "Add category",
    allCategories: "All categories",
    categoriesEmptyTitle: "No categories yet",
    categoriesEmptyText: "Add the first category from above.",
    thName: "Name",
    thProducts: "Products",
    deleteCategoryConfirm: (name: string) =>
      `Delete the category “${name}”? Its products will become uncategorized.`,
    ordersTitle: "All orders",
    ordersEmptyTitle: "No orders have arrived yet",
    ordersEmptyText: "When customers order, they will appear here.",
    thOrderNo: "Order number",
    thCustomer: "Customer",
    thProductsCol: "Products",
    thTotal: "Total",
    thPayment: "Payment",
    thStatus: "Status",
    statusAria: (orderNo: string) => `Status of order ${orderNo}`,
    settingsTitle: "Store settings",
    storeName: "Store name",
    phone: "Phone",
    phonePh: "01XXXXXXXXX",
    bkashNumber: "bKash number",
    bkashHint: "Customers will send bKash payments to this number.",
    deliveryCharge: "Delivery charge (taka)",
    address: "Address",
    addressPh: "Store address",
    storeDescriptionPh: "Briefly about the store",
    urlLabel: "Store address (slug):",
    planLabel: "Plan:",
    feeLabel: "Monthly fee:",
    settingsSubmit: "Save",
    saveProductFail: "Could not save the product.",
    deleteProductFail: "Could not delete the product.",
    saveCategoryFail: "Could not save the category.",
    deleteCategoryFail: "Could not delete the category.",
    orderStatusFail: "Could not update the order status.",
    settingsFail: "Could not save the settings.",
    productSavedFallback: "Product saved.",
    productDeletedMsg: "Product deleted.",
    categoryAddedFallback: "Category added.",
    categoryDeletedMsg: "Category deleted.",
    orderStatusFallback: "Order status updated.",
    settingsSavedFallback: "Store details updated.",
  },
  actionErrors: {
    "লগইন করা নেই। অনুগ্রহ করে আবার লগইন করুন।": "You are not logged in. Please log in again.",
    "ডেটা পড়া যায়নি।": "Could not load the data.",
    "দোকানের নাম দিন।": "Please enter the store name.",
    "স্লাগ খালি — ইংরেজি অক্ষরে স্লাগ দিন (যেমন: my-shop)।":
      "Slug is empty — enter a slug in English letters (e.g. my-shop).",
    "স্লাগে শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও - চলবে।":
      "A slug can only contain lowercase English letters, numbers and -.",
    "এই স্লাগটি ইতিমধ্যে ব্যবহৃত হচ্ছে।": "This slug is already in use.",
    "নতুন দোকানের জন্য অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড দিন।":
      "Enter an admin username and password for the new store.",
    "ইউজারনেম কমপক্ষে ৩ অক্ষরের হতে হবে।": "The username must be at least 3 characters.",
    "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।": "The password must be at least 8 characters.",
    "এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হচ্ছে।": "This username is already in use.",
    "দোকান তৈরি হয়েছে।": "Store created.",
    "দোকান আপডেট হয়েছে।": "Store updated.",
    "দোকান সংরক্ষণ করা যায়নি।": "Could not save the store.",
    "দোকান মুছে ফেলা হয়েছে।": "Store deleted.",
    "দোকান মোছা যায়নি।": "Could not delete the store.",
    "দোকান পাওয়া যায়নি।": "Store not found.",
    "অবস্থা বদলানো যায়নি।": "Could not change the status.",
    "দোকানটি বন্ধ করা হয়েছে।": "The store has been suspended.",
    "দোকানটি আবার চালু করা হয়েছে।": "The store is active again.",
    "ক্যাটাগরির নাম দিন।": "Please enter the category name.",
    "এই ক্যাটাগরিটি ইতিমধ্যে আছে।": "This category already exists.",
    "ক্যাটাগরি যোগ হয়েছে।": "Category added.",
    "ক্যাটাগরি সংরক্ষণ করা যায়নি।": "Could not save the category.",
    "ক্যাটাগরি পাওয়া যায়নি।": "Category not found.",
    "ক্যাটাগরি মুছে ফেলা হয়েছে।": "Category deleted.",
    "ক্যাটাগরি মোছা যায়নি।": "Could not delete the category.",
    "পণ্যের নাম দিন।": "Please enter the product name.",
    "পণ্য পাওয়া যায়নি।": "Product not found.",
    "পণ্য আপডেট হয়েছে।": "Product updated.",
    "পণ্য যোগ হয়েছে।": "Product added.",
    "পণ্য সংরক্ষণ করা যায়নি।": "Could not save the product.",
    "পণ্য মুছে ফেলা হয়েছে।": "Product deleted.",
    "পণ্য মোছা যায়নি।": "Could not delete the product.",
    "অবৈধ অর্ডার অবস্থা।": "Invalid order status.",
    "অর্ডার পাওয়া যায়নি।": "Order not found.",
    "অর্ডারের অবস্থা আপডেট হয়েছে।": "Order status updated.",
    "অর্ডারের অবস্থা বদলানো যায়নি।": "Could not update the order status.",
    "দোকানের তথ্য আপডেট হয়েছে।": "Store details updated.",
    "সেটিংস সংরক্ষণ করা যায়নি।": "Could not save the settings.",
    "নাম ও ফোন নম্বর দিন।": "Please enter your name and phone number.",
    "কার্ট খালি — প্রথমে পণ্য যোগ করুন।": "Your cart is empty — add products first.",
    "পেমেন্টের মাধ্যম ঠিক নয়।": "The payment method is not valid.",
    "বিকাশ TrxID দিন।": "Please enter the bKash TrxID.",
    "দোকানটি পাওয়া যায়নি বা বর্তমানে বন্ধ আছে।": "The store was not found or is currently closed.",
    "পরিমাণ ঠিক নয়।": "The quantity is not valid.",
    "একটি পণ্য পাওয়া যায়নি।": "A product was not found.",
    "অর্ডার করা যায়নি।": "Could not place the order.",
    "ইউজারনেম ও পাসওয়ার্ড দুটোই দিন।": "Please enter both your username and password.",
    "সার্ভারে AUTH_SECRET সেট করা হয়নি — লগইন করা যাচ্ছে না।":
      "Login is not configured on the server (AUTH_SECRET is missing).",
    "ভুল ইউজারনেম বা পাসওয়ার্ড।": "Wrong username or password.",
    "এই দোকানটি বর্তমানে বন্ধ আছে। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।":
      "This store is currently suspended. Please contact the Super Admin.",
    "ডেটাবেসের সাথে সংযোগ করা যাচ্ছে না। পরে আবার চেষ্টা করুন।":
      "Cannot connect to the database. Please try again later.",
    "ডেটাবেস সংযোগ সেট করা হয়নি — DATABASE_URL (অথবা POSTGRES_URL) env var দিন। Vercel-এ Neon Postgres ইন্টিগ্রেশন যাচাই করুন।":
      "Database connection is not configured — set the DATABASE_URL (or POSTGRES_URL) env var. Check the Neon Postgres integration on Vercel.",
    "এই কাজের অনুমতি আপনার নেই।": "You do not have permission for this.",
    "আপনি শুধু নিজের দোকানের ডেটা ব্যবহার করতে পারবেন।":
      "You can only use your own store's data.",
    "SETUP_SECRET সার্ভারে সেট করা হয়নি।": "SETUP_SECRET is not set on the server.",
    "অননুমোদিত।": "Unauthorized.",
    "ডেটাবেসের টেবিল তৈরি হয়েছে।": "Database tables created.",
    "টেবিল তৈরি করা যায়নি।": "Could not create the tables.",
  },
};

export const dict: Record<Lang, Dict> = { bn, en };

// সার্ভার থেকে আসা বাংলা বার্তা অনুবাদ (ক্লায়েন্ট-সাইড ফলব্যাক):
// চাবি না মিললে মূল বার্তাটাই ফেরত যায় — তাই অচেনা ত্রুটি হারায় না।
// স্টকের বার্তায় পণ্যের নাম ও সংখ্যা গতিশীল থাকে, তাই সেটি প্যাটার্নে মেলে।
export function translateActionMessage(lang: Lang, msg: string): string {
  if (lang === "bn" || !msg) return msg;
  const exact = dict.en.actionErrors[msg];
  if (exact) return exact;
  const stock = /^“(.+)”-এর স্টক যথেষ্ট নেই \(আছে (\d+)টি\)।$/.exec(msg);
  if (stock) return `Not enough stock for “${stock[1]}” (only ${stock[2]} in stock).`;
  return msg;
}
