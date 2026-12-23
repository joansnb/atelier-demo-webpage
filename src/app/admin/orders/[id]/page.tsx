import Link from "next/link";
import { Suspense } from "react";
import { adminMetadata, requireAdmin } from "@/lib/session";

type Props = PageProps<"/admin/orders/[id]">;

export const generateMetadata = () => adminMetadata("Order details");

export default function AdminOrderPage({ params }: Props) {
  return (
    <Suspense>
      <Order params={params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<Props, "params">) {
  const { id } = await params;
  await requireAdmin(`/admin/orders/${id}`);

  return (
    <>
      <Link
        href="/admin/orders"
        className="text-link inline-block py-1 text-sm font-medium"
      >
        All orders
      </Link>
      <h1 className="section-title mt-4">Order details</h1>
      <p className="mt-2 text-base text-muted">
        Orders can&apos;t be viewed here yet.
      </p>
    </>
  );
}
