import type { Photo } from "@/lib/sample-data";

// Checks what an admin typed. The server decides with these rules; the form
// only shares the limits. Error keys are the names of the form's inputs.

export const MAX_PHOTOS = 8;
/** Stripe refuses payments under €0.50. */
const MIN_PRICE_CENTS = 50;

export type FieldErrors = Record<string, string>;

/** What can be edited. The slug and stock have their own rules. */
export type ProductValues = {
  name: string;
  detail: string;
  description: string;
  label: string | null;
  categoryId: number;
  priceCents: number;
  details: string[];
  photos: [Photo, ...Photo[]];
};

export const photoField = (index: number, part: "src" | "alt" | "position") =>
  `photo-${index}-${part}`;

/** Whether a value from outside can be a row's id. */
export const isId = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) > 0 &&
  (value as number) < 1_000_000_000;

/** The most units that a product can have. */
export const MAX_STOCK = 999_999;

/** Units from what was typed, or null if it isn't a whole number. */
export const parseStock = (text: string) =>
  /^\d{1,6}$/.test(text.trim()) ? Number(text) : null;

/** Units to add or remove at once, from 1 to 9,999, or null if it's not that. */
export const parseUnits = (text: string) =>
  /^\d{1,4}$/.test(text.trim()) && Number(text) > 0 ? Number(text) : null;

/**
 * Euros as typed to whole cents, without decimals in between. "1,890" is
 * refused, because it could mean €1,890 or €1.89.
 */
export function parsePrice(text: string) {
  const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

const slugFrom = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\p{M}'’]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Only addresses that next.config.ts allows; any other breaks store pages. */
function parsePhotoUrl(text: string) {
  if (!URL.canParse(text)) return null;
  const url = new URL(text);
  return url.origin === "https://images.unsplash.com" &&
    !url.username &&
    !url.password &&
    /^\/photo-[^/]+$/.test(url.pathname)
    ? url.href
    : null;
}

/** Trimmed text of a field. Files, and characters Postgres refuses, are dropped. */
function read(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string"
    ? value
        .replace(/\r\n?/g, "\n")
        .replace(/[^\P{Cc}\n]/gu, " ")
        .trim()
    : "";
}

function createReader(form: FormData) {
  const errors: FieldErrors = {};
  /** Text that must be there, on one line and within `max` characters. */
  const text = (name: string, missing: string, max: number) => {
    const value = read(form, name).replace(/\s+/g, " ");
    if (!value) errors[name] = missing;
    else if (value.length > max) {
      errors[name] = `Use ${max} characters or fewer.`;
    }
    return value;
  };
  return { errors, text };
}

function parsePhotos(
  form: FormData,
  { errors, text }: ReturnType<typeof createReader>,
) {
  const photos: Photo[] = [];
  for (let index = 0; index < MAX_PHOTOS; index++) {
    const names = {
      src: photoField(index, "src"),
      alt: photoField(index, "alt"),
      position: photoField(index, "position"),
    };
    // Photos left completely empty are skipped.
    if (!Object.values(names).some((name) => read(form, name))) continue;

    const typed = text(names.src, "Enter the photo's address.", 500);
    const src = parsePhotoUrl(typed);
    if (!errors[names.src]) {
      if (!src) {
        errors[names.src] =
          "Use an address that starts with https://images.unsplash.com/photo-";
      } else if (photos.some((photo) => photo.src === src)) {
        errors[names.src] = "This photo is already in the list.";
      }
    }
    const alt = text(names.alt, "Describe the photo.", 200);
    const position = read(form, names.position);
    if (position && !/^(\d\d?|100)% (\d\d?|100)%$/.test(position)) {
      errors[names.position] = "Use two percentages, such as 50% 20%.";
    }
    photos.push({ src: src ?? "", alt, ...(position && { position }) });
  }
  if (photos.length === 0) {
    errors[photoField(0, "src")] = "Add at least one photo.";
  }
  return photos;
}

function parseValues(
  form: FormData,
  reader: ReturnType<typeof createReader>,
): ProductValues {
  const { errors, text } = reader;

  const name = text("name", "Enter a name.", 100);
  const detail = text("detail", "Enter a color or material.", 60);

  const description = read(form, "description").replace(/\s+/g, " ");
  if (!description) errors.description = "Enter a description.";
  else if (description.length > 1000) {
    errors.description = "Use 1000 characters or fewer.";
  }

  const label = read(form, "label").replace(/\s+/g, " ");
  if (label.length > 20) errors.label = "Use 20 characters or fewer.";

  const categoryId = Number(read(form, "categoryId"));
  if (!isId(categoryId)) errors.categoryId = "Choose a category.";

  const priceCents = parsePrice(read(form, "price"));
  if (priceCents === null) {
    errors.price =
      "Enter a price in euros without a thousands separator, such as 1890 or 1890.50.";
  } else if (priceCents < MIN_PRICE_CENTS) {
    errors.price = "The lowest price that can be charged is €0.50.";
  }

  const details = read(form, "details")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (details.length === 0) errors.details = "Enter at least one detail.";
  else if (details.length > 12) errors.details = "Use 12 details or fewer.";
  else if (details.some((line) => line.length > 100)) {
    errors.details = "Use 100 characters or fewer for each detail.";
  }

  const photos = parsePhotos(form, reader) as ProductValues["photos"];

  return {
    name,
    detail,
    description,
    label: label || null,
    categoryId,
    priceCents: priceCents ?? 0,
    details,
    photos,
  };
}

const result = <T>(values: T, errors: FieldErrors) =>
  Object.keys(errors).length > 0
    ? { ok: false as const, errors }
    : { ok: true as const, values };

export function parseProduct(form: FormData) {
  const reader = createReader(form);
  return result(parseValues(form, reader), reader.errors);
}

/** A new product also needs its page address and first stock. */
export function parseNewProduct(form: FormData) {
  const reader = createReader(form);
  const { errors } = reader;
  const values = parseValues(form, reader);

  const typed = read(form, "slug");
  const slug = typed || slugFrom(values.name);
  if (typed || !errors.name) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      errors.slug =
        "Use lowercase letters and numbers, with single hyphens between words.";
    } else if (slug.length > 100) errors.slug = "Use 100 characters or fewer.";
  }

  const stock = parseStock(read(form, "stock"));
  if (stock === null) {
    errors.stock = "Enter a whole number, or 0 if it's sold out.";
  }
  return result({ ...values, slug, stock: stock ?? 0 }, errors);
}
