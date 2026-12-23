import { getBag } from "@/lib/bag";

/** For the header, which can't read the cookie itself on static pages. */
export async function GET() {
  const { count } = await getBag();
  return Response.json(
    { count },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
