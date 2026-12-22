// Placeholder storefront content. Names, prices and copy are invented, and the
// photos are from Unsplash. Replace with real catalog data when it exists.

export type Photo = {
  src: string;
  alt: string;
  /** CSS object-position, for when the default centered crop cuts the subject. */
  position?: string;
};

export type Product = {
  slug: string;
  name: string;
  detail: string;
  /** Whole US dollars. */
  price: number;
  label?: string;
  photo: Photo;
  /** Second view of the same product, shown on hover. */
  alternate?: Photo;
};

export type Category = { name: string; href: string; photo: Photo };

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

const unsplash = (id: string, width = 1200) =>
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
];

export const hero = {
  title: "The Camel Jacket",
  description: "Soft wool, clean lines, made for the cold months.",
  photo: {
    src: unsplash("1645819134235-3a84d184644f", 2800),
    alt: "Model in dark sunglasses and a camel wool jacket against a slate blue sky",
    position: "50% 0%",
  } satisfies Photo,
};

export const categories: Category[] = [
  {
    name: "Bags",
    href: "/collections/bags",
    photo: {
      src: unsplash("1691480150204-66dd1eb77391", 900),
      alt: "Tan leather top-handle bag",
    },
  },
  {
    name: "Shoes",
    href: "/collections/shoes",
    photo: {
      src: unsplash("1789110519431-0a9bf0af5074", 900),
      alt: "Black patent slingback with a rounded heel",
    },
  },
  {
    name: "Jewelry",
    href: "/collections/jewelry",
    photo: {
      src: unsplash("1682823544433-aae34df4e3da", 900),
      alt: "Gold necklaces, rings and earrings displayed on pale stone",
    },
  },
  {
    name: "Eyewear",
    href: "/collections/eyewear",
    photo: {
      src: unsplash("1766998224439-9f048ed4d687", 900),
      alt: "Black acetate glasses with patterned arms",
    },
  },
];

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

export const newArrivals: Product[] = [
  {
    slug: "leather-trench-coat",
    name: "Leather trench coat",
    detail: "Black",
    price: 2450,
    label: "New",
    photo: {
      src: unsplash("1779153249388-5b80de105ec7"),
      alt: "Black leather trench coat with a raised collar",
      position: "50% 20%",
    },
    alternate: {
      src: unsplash("1779153249431-f740efb53c0b"),
      alt: "",
    },
  },
  {
    slug: "embossed-top-handle-bag",
    name: "Embossed top-handle bag",
    detail: "Saffron",
    price: 1290,
    photo: {
      src: unsplash("1640901556395-f0e709c33494"),
      alt: "Yellow embossed leather bag with a single top handle",
    },
    alternate: {
      src: unsplash("1640901555365-cbbb76b0009b"),
      alt: "",
      position: "75% 50%",
    },
  },
  {
    slug: "slouch-leather-boot",
    name: "Slouch leather boot",
    detail: "Black",
    price: 980,
    photo: {
      src: unsplash("1763661300203-aa3e2702f510"),
      alt: "Pair of black leather boots with a folded shaft",
    },
  },
  {
    slug: "wool-field-jacket",
    name: "Wool field jacket",
    detail: "Charcoal",
    price: 1650,
    photo: {
      src: unsplash("1645561305577-4cb5be67a40a"),
      alt: "Oversized charcoal wool jacket with chest pockets",
    },
    alternate: {
      src: unsplash("1645561305502-63a9ba09ab09"),
      alt: "",
      position: "55% 50%",
    },
  },
  {
    slug: "structured-shoulder-bag",
    name: "Structured shoulder bag",
    detail: "Taupe",
    price: 1120,
    photo: {
      src: unsplash("1665832102316-9fd8e8f77c88"),
      alt: "Taupe leather shoulder bag worn with a cream jacket",
      position: "50% 70%",
    },
  },
  {
    slug: "open-knit-mohair-sweater",
    name: "Open-knit mohair sweater",
    detail: "Ivory",
    price: 690,
    photo: {
      src: unsplash("1773747310674-b42a55d72003"),
      alt: "Ivory open-knit sweater on a hanger",
    },
  },
  {
    slug: "burnished-chelsea-boot",
    name: "Burnished Chelsea boot",
    detail: "Dark brown",
    price: 890,
    photo: {
      src: unsplash("1777987601677-3059be0e1388"),
      alt: "Pair of polished dark brown Chelsea boots",
    },
  },
  {
    slug: "sculpted-hoop-earrings",
    name: "Sculpted hoop earrings",
    detail: "Gold tone",
    price: 340,
    photo: {
      src: unsplash("1655255114527-d0a834d9a774"),
      alt: "Rounded gold-tone hoop earrings beside a fine chain",
      position: "30% 0%",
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

export const spotlight = {
  slug: "pleated-tote",
  name: "The Pleated Tote",
  price: 1380,
  description:
    "Folded panels give this soft tote its shape. It holds a laptop, a scarf and the rest of your day, and still sits neatly at your side.",
  details: ["Two top handles", "Fits a 13-inch laptop", "Available in black"],
  photo: {
    src: unsplash("1628149453636-23e882b3c1fc", 1800),
    alt: "Hand holding a soft black tote with vertical pleats",
    position: "50% 60%",
  } satisfies Photo,
};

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
