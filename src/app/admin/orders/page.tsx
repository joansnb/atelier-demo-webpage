import { Suspense } from "react";
import { adminMetadata, requireAdmin } from "@/lib/session";

export const generateMetadata = () => adminMetadata("Orders");

export default function AdminOrdersPage() {
  return (
    <Suspense>
      <Orders />
    </Suspense>
  );
}

async function Orders() {
  await requireAdmin("/admin/orders");

  return (
    <>
      <h1 className="section-title">Orders</h1>
      <p className="mt-2 text-base text-muted">
        Orders can&apos;t be viewed here yet.
      </p>
    </>
  );
}
