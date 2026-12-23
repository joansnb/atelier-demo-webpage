import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { InventoryList } from "@/components/admin/inventory-list";
import { LOW_STOCK } from "@/components/product/stock-status";
import { getInventory } from "@/lib/admin-catalog";
import { adminMetadata, requireAdmin } from "@/lib/session";

type Props = PageProps<"/admin/inventory">;

export const generateMetadata = () => adminMetadata("Inventory");

const filters = [
  { id: "all", label: "All", matches: () => true },
  {
    id: "low",
    label: "Low",
    matches: (stock: number) => stock > 0 && stock <= LOW_STOCK,
  },
  { id: "sold-out", label: "Sold out", matches: (stock: number) => stock === 0 },
];

const MAX_QUERY = 80;

export default function InventoryPage({ searchParams }: Props) {
  return (
    <Suspense>
      <Inventory searchParams={searchParams} />
    </Suspense>
  );
}

async function Inventory({ searchParams }: Pick<Props, "searchParams">) {
  // Without the filters, because sign-in can't return to them.
  await requireAdmin("/admin/inventory");
  const { show, q } = await searchParams;
  const filter = filters.find(({ id }) => id === show) ?? filters[0];
  const query = typeof q === "string" ? q.trim().slice(0, MAX_QUERY) : "";

  const products = await getInventory();
  const found = products.filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );
  const shown = found.filter(({ stock }) => filter.matches(stock));

  return (
    <>
      <h1 className="section-title">Inventory</h1>
      <p className="mt-2 max-w-xl text-base text-muted">
        Units that can still be bought. Pieces already ordered aren&apos;t
        included, so leave them out if you count what&apos;s on the shelf.
      </p>
      <Form
        action="/admin/inventory"
        role="search"
        className="mt-8 flex max-w-xl"
      >
        {filter.id !== "all" && (
          <input type="hidden" name="show" value={filter.id} />
        )}
        <input
          // Follows the address when it changes some other way.
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          maxLength={MAX_QUERY}
          autoComplete="off"
          enterKeyHint="search"
          aria-label="Search by product name"
          placeholder="Product name"
          className="h-12 min-w-0 flex-1 border border-muted px-4 text-base placeholder:text-muted"
        />
        <button
          type="submit"
          className="button button-black -ml-px cursor-pointer"
        >
          Search
        </button>
      </Form>
      <nav aria-label="Filter by stock" className="mt-4">
        <ul className="flex flex-wrap gap-x-6">
          {filters.map(({ id, label, matches }) => (
            <li key={id}>
              <Link
                href={inventoryPath(id, query)}
                aria-current={id === filter.id ? "page" : undefined}
                className="inline-block py-3 text-sm font-medium underline-offset-8 hover:underline aria-[current]:underline"
              >
                {label}{" "}
                <span className="font-normal text-muted tabular-nums">
                  {found.filter(({ stock }) => matches(stock)).length}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* Always rendered, because the last row of a filter stays after a save. */}
      <InventoryList
        key={`${filter.id} ${query}`}
        products={products.map(({ id, name, stock, held, photos, category }) => ({
          id,
          name,
          stock,
          held,
          photos,
          category,
        }))}
        shown={shown.map(({ id }) => id)}
        emptyMessage={
          query
            ? `No products here match “${query}”.`
            : "No products here at the moment."
        }
      />
    </>
  );
}

function inventoryPath(show: string, query: string) {
  const params = new URLSearchParams();
  if (show !== "all") params.set("show", show);
  if (query) params.set("q", query);
  return params.size > 0 ? `/admin/inventory?${params}` : "/admin/inventory";
}
