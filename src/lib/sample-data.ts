// Placeholder navigation and editorial content. Copy is invented and the photos
// are from Unsplash. Products and categories live in the database: see
// src/lib/catalog.ts for reads and src/db/seed.ts for the sample catalog.

export type Photo = {
  src: string;
  alt: string;
  /** CSS object-position, for when the default centered crop cuts the subject. */
  position?: string;
};

export type Collection = {
  name: string;
  description: string;
  href: string;
  photo: Photo;
};

export type Service = {
  title: string;
  description: string;
  link: { label: string; href: string };
  photo: Photo;
};

export const unsplash = (id: string, width = 2000) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format`;

export const navigation = [
  { label: "New In", href: "/collections/new-in" },
  { label: "Women", href: "/collections/women" },
  { label: "Men", href: "/collections/men" },
  { label: "Outerwear", href: "/collections/outerwear" },
  { label: "Bags", href: "/collections/bags" },
  { label: "Shoes", href: "/collections/shoes" },
  { label: "Jewelry", href: "/collections/jewelry" },
  { label: "Eyewear", href: "/collections/eyewear" },
] as const;

export const hero = {
  title: "The Camel Jacket",
  description: "Soft wool, clean lines, made for the cold months.",
  photo: {
    src: unsplash("1645819134235-3a84d184644f", 2800),
    alt: "Model in dark sunglasses and a camel wool jacket against a slate blue sky",
    position: "50% 0%",
  } satisfies Photo,
};

export const collections: Collection[] = [
  {
    name: "Sand and Stone",
    description: "Long, belted shapes in warm neutrals.",
    href: "/collections/sand-and-stone",
    photo: {
      src: unsplash("1762605135012-56a59a059e60", 1800),
      alt: "Model in a long belted beige coat standing beside pale stone steps",
      position: "50% 60%",
    },
  },
  {
    name: "City Leather",
    description: "Polished black leather for day and night.",
    href: "/collections/city-leather",
    photo: {
      src: unsplash("1779153249963-1c190305cff0", 1800),
      alt: "Model walking in a long black leather coat and slingback heels",
      position: "50% 45%",
    },
  },
];

export const campaign = {
  title: "Shape and Shadow",
  description: "A study in volume, cut entirely in black.",
  href: "/collections/shape-and-shadow",
  photo: {
    src: unsplash("1603189343302-e603f7add05a", 2800),
    alt: "Model in a dramatic wide-sleeved black jacket against a white background",
    position: "50% 0%",
  } satisfies Photo,
};

/** Product featured near the end of the homepage. */
export const spotlightSlug = "pleated-tote";

export const services: Service[] = [
  {
    title: "Book an appointment",
    description: "Spend time with an advisor, in store or by video.",
    link: { label: "Plan your visit", href: "/services/appointments" },
    photo: {
      src: unsplash("1769107805465-bfd41863f1a0"),
      alt: "Boutique rail of neutral clothing beside a concrete column",
    },
  },
  {
    title: "Made to fit",
    description: "Our tailors adjust each piece to your measurements.",
    link: { label: "See alterations", href: "/services/alterations" },
    photo: {
      src: unsplash("1796323564701-42454043b01a"),
      alt: "Tailor at work with a measuring tape around the neck",
    },
  },
  {
    title: "Care and repair",
    description: "Keep your coats and leather in good condition for longer.",
    link: { label: "Explore care", href: "/services/care" },
    photo: {
      src: unsplash("1673201230274-c4dbd20c3f79"),
      alt: "Tan garment pattern pieces hanging in a workroom",
    },
  },
];

export const footerColumns = [
  { title: "Shop", links: navigation.slice(0, 5) },
  {
    title: "Help",
    links: [
      { label: "Contact", href: "/help/contact" },
      { label: "Shipping", href: "/help/shipping" },
      { label: "Returns", href: "/help/returns" },
      { label: "Size guide", href: "/help/size-guide" },
    ],
  },
  {
    title: "Services",
    links: services.map(({ title, link }) => ({
      label: title,
      href: link.href,
    })),
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Stores", href: "/stores" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];
