// Adds the sample catalog. Rows whose slug already exists are left alone, so
// running it again never overwrites edited prices or stock.
// Node runs this file directly, so runtime imports need relative .ts paths.
import nextEnv from "@next/env";
import { drizzle } from "drizzle-orm/neon-http";
import { unsplash } from "../lib/sample-data.ts";
import { categories, products } from "./schema.ts";

type SampleProduct = Omit<
  typeof products.$inferInsert,
  "categoryId" | "createdAt"
> & { category: (typeof sampleCategories)[number]["name"] };

const sampleCategories = [
  { slug: "women", name: "Women" },
  { slug: "men", name: "Men" },
  { slug: "outerwear", name: "Outerwear" },
  {
    slug: "bags",
    name: "Bags",
    photo: {
      src: unsplash("1691480150204-66dd1eb77391", 900),
      alt: "Tan leather top-handle bag",
    },
  },
  {
    slug: "shoes",
    name: "Shoes",
    photo: {
      src: unsplash("1789110519431-0a9bf0af5074", 900),
      alt: "Black patent slingback with a rounded heel",
    },
  },
  {
    slug: "jewelry",
    name: "Jewelry",
    photo: {
      src: unsplash("1682823544433-aae34df4e3da", 900),
      alt: "Gold necklaces, rings and earrings displayed on pale stone",
    },
  },
  {
    slug: "eyewear",
    name: "Eyewear",
    photo: {
      src: unsplash("1766998224439-9f048ed4d687", 900),
      alt: "Black acetate glasses with patterned arms",
    },
  },
] satisfies (typeof categories.$inferInsert)[];

/** Newest first. */
const sampleProducts: SampleProduct[] = [
  {
    slug: "leather-trench-coat",
    name: "Leather trench coat",
    detail: "Black",
    category: "Outerwear",
    priceCents: 2450_00,
    label: "New",
    stock: 6,
    description:
      "A long trench cut from textured black leather, with a wide collar that stands up against the wind. Wear it open over a dress or buttoned to the neck.",
    details: ["Textured leather", "Wide collar", "Side pockets"],
    photos: [
      {
        src: unsplash("1779153249388-5b80de105ec7"),
        alt: "Black leather trench coat with a raised collar",
        position: "50% 20%",
      },
      {
        src: unsplash("1779153249431-f740efb53c0b"),
        alt: "Full-length view of the black leather trench coat",
      },
      {
        src: unsplash("1779153249963-1c190305cff0"),
        alt: "Side view of the black leather trench coat in motion",
      },
    ],
  },
  {
    slug: "embossed-top-handle-bag",
    name: "Embossed top-handle bag",
    detail: "Saffron",
    category: "Bags",
    priceCents: 1290_00,
    stock: 2,
    description:
      "A compact bag in glossy embossed leather, finished with dark painted edges and a metal turn lock. Carry it by the handle or clip on the strap.",
    details: ["Embossed leather", "Metal turn lock", "Detachable strap"],
    photos: [
      {
        src: unsplash("1640901556395-f0e709c33494"),
        alt: "Yellow embossed leather bag with a single top handle",
      },
      {
        src: unsplash("1640901555365-cbbb76b0009b"),
        alt: "Close view of the yellow embossed leather and metal lock",
        position: "75% 50%",
      },
    ],
  },
  {
    slug: "slouch-leather-boot",
    name: "Slouch leather boot",
    detail: "Black",
    category: "Shoes",
    priceCents: 980_00,
    stock: 9,
    description:
      "A tall boot with a loose, folded shaft and a pointed toe. The block heel keeps it steady from morning to evening.",
    details: ["Smooth leather", "Folded shaft", "Block heel"],
    photos: [
      {
        src: unsplash("1763661300203-aa3e2702f510"),
        alt: "Pair of black leather boots with a folded shaft",
      },
    ],
  },
  {
    slug: "wool-field-jacket",
    name: "Wool field jacket",
    detail: "Charcoal",
    category: "Outerwear",
    priceCents: 1650_00,
    stock: 3,
    description:
      "A roomy jacket in dense charcoal wool, with dropped shoulders and large chest pockets. There is space for a thick knit underneath.",
    details: ["Wool", "Button front", "Two flap chest pockets"],
    photos: [
      {
        src: unsplash("1645561305577-4cb5be67a40a"),
        alt: "Oversized charcoal wool jacket with chest pockets",
      },
      {
        src: unsplash("1645561305502-63a9ba09ab09"),
        alt: "Charcoal wool jacket worn open, showing the collar and chest pocket",
        position: "55% 50%",
      },
    ],
  },
  {
    slug: "structured-shoulder-bag",
    name: "Structured shoulder bag",
    detail: "Taupe",
    category: "Bags",
    priceCents: 1120_00,
    stock: 7,
    description:
      "Clean panels and a firm base help this bag hold its shape. Taupe leather goes with every neutral in your wardrobe.",
    details: ["Smooth leather", "Top handle", "Structured base"],
    photos: [
      {
        // The original is landscape, so crop it before scaling to keep it sharp.
        src: `${unsplash("1665832102316-9fd8e8f77c88", 1500)}&ar=3:4&fit=crop`,
        alt: "Taupe leather shoulder bag worn with a cream jacket",
      },
    ],
  },
  {
    slug: "open-knit-mohair-sweater",
    name: "Open-knit mohair sweater",
    detail: "Ivory",
    category: "Women",
    priceCents: 690_00,
    stock: 0,
    description:
      "A light, airy sweater knitted loosely so the layer beneath shows through. The full sleeves gather softly at the cuff.",
    details: ["Mohair blend", "Open knit", "Full sleeves"],
    photos: [
      {
        src: unsplash("1773747310674-b42a55d72003"),
        alt: "Ivory open-knit sweater on a hanger",
      },
    ],
  },
  {
    slug: "burnished-chelsea-boot",
    name: "Burnished Chelsea boot",
    detail: "Dark brown",
    category: "Shoes",
    priceCents: 890_00,
    stock: 12,
    description:
      "A slim Chelsea boot, polished by hand for a deeper color at the toe and heel. Elastic sides make it easy to pull on.",
    details: ["Burnished leather", "Elastic side panels", "Pull tab at the heel"],
    photos: [
      {
        src: unsplash("1777987601677-3059be0e1388"),
        alt: "Pair of polished dark brown Chelsea boots",
      },
    ],
  },
  {
    slug: "sculpted-hoop-earrings",
    name: "Sculpted hoop earrings",
    detail: "Gold tone",
    category: "Jewelry",
    priceCents: 340_00,
    stock: 5,
    description:
      "Small hoops with a full, rounded shape that catches the light from every side. Light enough to wear all day.",
    details: ["Gold-tone metal", "Hinged fastening", "Sold as a pair"],
    photos: [
      {
        src: unsplash("1655255114527-d0a834d9a774"),
        alt: "Rounded gold-tone hoop earrings beside a fine chain",
        position: "30% 0%",
      },
    ],
  },
  {
    slug: "pleated-tote",
    name: "The Pleated Tote",
    detail: "Black",
    category: "Bags",
    priceCents: 1380_00,
    stock: 4,
    description:
      "Folded panels give this soft tote its shape. It holds a laptop, a scarf and the rest of your day, and still sits neatly at your side.",
    details: ["Two top handles", "Fits a 13-inch laptop", "Available in black"],
    photos: [
      {
        src: unsplash("1628149453636-23e882b3c1fc", 1800),
        alt: "Hand holding a soft black tote with vertical pleats",
        position: "50% 60%",
      },
    ],
  },
];

const NEWEST = Date.UTC(2026, 11, 1);
const DAY = 24 * 60 * 60 * 1000;

async function seed() {
  // Load .env files the same way Next.js does.
  nextEnv.loadEnvConfig(process.cwd());
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Missing environment variable DATABASE_URL.");
  }
  const db = drizzle(url);

  const newCategories = await db
    .insert(categories)
    .values(sampleCategories)
    .onConflictDoNothing({ target: categories.slug })
    .returning({ id: categories.id });

  const rows = await db
    .select({ id: categories.id, slug: categories.slug })
    .from(categories);
  const categoryIds = new Map(rows.map(({ id, slug }) => [slug, id]));

  const newProducts = await db
    .insert(products)
    .values(
      sampleProducts.map(({ category, ...product }, index) => {
        const categoryId = categoryIds.get(category.toLowerCase());
        if (!categoryId) throw new Error(`Missing category ${category}.`);
        return {
          ...product,
          categoryId,
          // A day apart, so new arrivals keep the order above.
          createdAt: new Date(NEWEST - index * DAY),
        };
      }),
    )
    .onConflictDoNothing({ target: products.slug })
    .returning({ id: products.id });

  console.log(
    `Added ${newCategories.length} categories and ${newProducts.length} products.`,
  );
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
