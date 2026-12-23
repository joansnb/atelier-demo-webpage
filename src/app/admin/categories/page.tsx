import { Suspense } from "react";
import { adminMetadata, requireAdmin } from "@/lib/session";

export const generateMetadata = () => adminMetadata("Categories");

export default function AdminCategoriesPage() {
  return (
    <Suspense>
      <Categories />
    </Suspense>
  );
}

async function Categories() {
  await requireAdmin("/admin/categories");

  return (
    <>
      <h1 className="section-title">Categories</h1>
      <p className="mt-2 text-base text-muted">
        There are no category tools here yet.
      </p>
    </>
  );
}
