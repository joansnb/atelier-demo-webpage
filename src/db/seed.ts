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
    slug: "camel-wool-overcoat",
    name: "Camel wool overcoat",
    detail: "Camel",
    category: "Men",
    priceCents: 1890_00,
    label: "New",
    stock: 8,
    description:
      "A knee-length overcoat in soft camel wool, cut with an easy shoulder and a notched lapel. It layers over a roll-neck as well as a suit.",
    details: ["Wool", "Notched lapel", "Single-breasted front"],
    photos: [
      {
        src: unsplash("1619603364937-8d7af41ef206"),
        alt: "Model in a camel wool overcoat over a brown roll-neck",
      },
    ],
  },
  {
    slug: "satin-lapel-blazer",
    name: "Satin-lapel blazer",
    detail: "Ivory",
    category: "Women",
    priceCents: 1490_00,
    label: "New",
    stock: 5,
    description:
      "A long ivory blazer with a strong shoulder and a contrasting white satin lapel. Wear it closed as an evening top or open over a slip dress.",
    details: ["Satin lapel", "Structured shoulder", "Buttoned cuffs"],
    photos: [
      {
        src: unsplash("1571513722275-4b41940f54b8"),
        alt: "Model in an ivory blazer with a white satin lapel and a red flower",
      },
    ],
  },
  {
    slug: "crescent-leather-bag",
    name: "Crescent leather bag",
    detail: "Black",
    category: "Bags",
    priceCents: 1180_00,
    stock: 6,
    description:
      "A rounded bag in glossy black leather that folds softly at the top. The wide shape opens easily and holds more than it appears to.",
    details: ["Glossy leather", "Zip closure", "Central seam"],
    photos: [
      {
        src: unsplash("1758542988969-39a10168b2ce"),
        alt: "Rounded black leather bag resting against a white wall",
      },
    ],
  },
  {
    slug: "leather-penny-loafer",
    name: "Leather penny loafer",
    detail: "Chestnut",
    category: "Shoes",
    priceCents: 790_00,
    stock: 10,
    description:
      "A classic penny loafer in polished chestnut leather, shaded by hand at the toe. The low heel and rounded shape suit denim and tailoring alike.",
    details: ["Polished leather", "Penny strap", "Low stacked heel"],
    photos: [
      {
        src: unsplash("1777987601447-266e128de448"),
        alt: "Pair of chestnut leather penny loafers on a black stool",
      },
    ],
  },
  {
    slug: "square-acetate-sunglasses",
    name: "Square acetate sunglasses",
    detail: "Black",
    category: "Eyewear",
    priceCents: 420_00,
    stock: 14,
    description:
      "Oversized square frames in glossy black acetate, with lenses that fade from dark to light. A simple shape that finishes any outfit.",
    details: ["Acetate frame", "Gradient lenses", "Oversized fit"],
    photos: [
      {
        src: unsplash("1728405034490-0d55d9b59af1"),
        alt: "Black square sunglasses on folded white fabric",
      },
    ],
  },
  {
    slug: "wool-roll-neck-sweater",
    name: "Wool roll-neck sweater",
    detail: "Oatmeal",
    category: "Women",
    priceCents: 620_00,
    stock: 7,
    description:
      "A relaxed sweater in brushed oatmeal wool, with a deep ribbed neck to fold as high as you like. Warm enough to wear without a coat in autumn.",
    details: ["Brushed wool", "Ribbed roll-neck", "Relaxed fit"],
    photos: [
      {
        src: unsplash("1637325261615-2966096e5366"),
        alt: "Model in an oatmeal wool roll-neck sweater against a dark background",
      },
      {
        src: unsplash("1637325262485-5cf1abb98c05"),
        alt: "Close view of the ribbed neck of the oatmeal sweater",
      },
    ],
  },
  {
    slug: "trio-heart-ring",
    name: "Trio heart ring",
    detail: "Gold tone",
    category: "Jewelry",
    priceCents: 290_00,
    stock: 3,
    description:
      "Three small hearts set with clear stones on a slim gold-tone band. Wear it alone or stacked with plain rings.",
    details: ["Gold-tone finish", "Clear stones", "Slim band"],
    photos: [
      {
        src: unsplash("1631982686092-e6561a853187"),
        alt: "Slim gold-tone ring with three small stone-set hearts",
        position: "50% 60%",
      },
    ],
  },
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

// When adding products to the top of the list, move this forward a day for each.
const NEWEST = Date.UTC(2026, 11, 8);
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
