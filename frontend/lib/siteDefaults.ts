export type SiteSettings = {
  homeHero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCtaText: string;
    primaryCtaHref: string;
    secondaryCtaText: string;
    secondaryCtaHref: string;
  };
  homeCounts: {
    featuredPlaces: number;
    featuredVillages: number;
    featuredTemples: number;
    featuredProducts: number;
  };
  shop: {
    title: string;
    subtitle: string;
  };
  cart: {
    title: string;
    emptyMessage: string;
    checkoutTitle: string;
    successMessage: string;
  };
  footer: {
    contactTitle: string;
    email: string;
    phone: string;
    address: string;
  };
};

export const siteDefaults: SiteSettings = {
  homeHero: {
    eyebrow: 'Karsog Valley, Himachal Pradesh',
    title: 'Karsog Hub - tourism, culture, temples, and local goods in one place.',
    subtitle:
      'Explore hidden temples, village life, and mountain produce. Simple English + Hinglish guide for travelers who want real local experiences, not just headlines.',
    primaryCtaText: 'Explore Places',
    primaryCtaHref: '/places',
    secondaryCtaText: 'Shop Local',
    secondaryCtaHref: '/shop'
  },
  homeCounts: {
    featuredPlaces: 4,
    featuredVillages: 6,
    featuredTemples: 6,
    featuredProducts: 4
  },
  shop: {
    title: 'Shop Local Goods',
    subtitle: 'Fresh mountain produce and pantry staples from Karsog farms. Cash on Delivery only.'
  },
  cart: {
    title: 'Your Cart',
    emptyMessage: 'Your cart is empty. Add items from the shop.',
    checkoutTitle: 'COD Checkout',
    successMessage: 'Order placed! Our team will confirm via call. COD only.'
  },
  footer: {
    contactTitle: 'Contact (NP Karsog)',
    email: 'npkarsog@gmail.com',
    phone: '01907-221600',
    address: 'Karsog, Himachal Pradesh 175011'
  }
};
