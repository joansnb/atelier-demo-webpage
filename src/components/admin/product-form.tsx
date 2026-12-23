"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import {
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import { createProduct, updateProduct } from "@/app/admin/products/actions";
import { FormAlert } from "@/components/account/form-alert";
import { TextField } from "@/components/account/text-field";
import type { AdminProduct } from "@/lib/admin-catalog";
import type { FieldErrors } from "@/lib/product-input";
import { SelectField, TextAreaField } from "./fields";
import { PhotoFields } from "./photo-fields";

type ProductFormProps = {
  categories: { id: number; name: string }[];
  /** Leave out to create a product. */
  product?: AdminProduct;
};

/** Creates a product, or edits everything but its address and stock. */
export function ProductForm(props: ProductFormProps) {
  // Next.js keeps this page alive after leaving it. A new key starts the form
  // again from the saved product, so old values can't be saved over new ones.
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((count) => count + 1), []);
  return <Fields key={visit} {...props} />;
}

function Fields({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");

  function showProblem(message: string, fieldErrors: FieldErrors = {}) {
    // Rendered before moving focus, so screen readers read the message too.
    flushSync(() => {
      setProblem(message);
      setErrors(fieldErrors);
    });
    form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    setProblem("");
    setErrors({});
    setSaved(false);

    startSaving(async () => {
      try {
        const result = product
          ? await updateProduct(product.id, data)
          : await createProduct(data);
        if (!result.ok) showProblem(result.message, result.errors);
        else if (product) setSaved(true);
        else router.push("/admin/products");
      } catch (error) {
        // Lets the action send people who are no longer admins elsewhere.
        unstable_rethrow(error);
        showProblem(
          "We couldn't reach the store. Check your connection and try again.",
        );
      }
    });
  }

  return (
    <form
      ref={form}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      onInput={() => setSaved(false)}
      className="space-y-6"
    >
      <TextField
        label="Name"
        name="name"
        defaultValue={product?.name}
        maxLength={100}
        required
        error={errors.name}
      />
      {!product && (
        <TextField
          label="Page address (optional)"
          name="slug"
          maxLength={100}
          placeholder="camel-wool-overcoat"
          hint="The end of the product's link. Leave it empty to use the name. It can't be changed later."
          error={errors.slug}
        />
      )}
      <TextField
        label="Color or material"
        name="detail"
        defaultValue={product?.detail}
        maxLength={60}
        required
        hint="Shown under the name."
        error={errors.detail}
      />
      <SelectField
        label="Category"
        name="categoryId"
        defaultValue={product?.category.id ?? ""}
        required
        error={errors.categoryId}
      >
        {!product && <option value="">Choose a category</option>}
        {categories.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Price in euros"
        name="price"
        inputMode="decimal"
        autoComplete="off"
        defaultValue={
          product && (product.priceCents / 100).toFixed(2).replace(".00", "")
        }
        required
        error={errors.price}
      />
      {!product && (
        <TextField
          label="Units available"
          name="stock"
          inputMode="numeric"
          autoComplete="off"
          required
          hint="0 shows the product as sold out."
          error={errors.stock}
        />
      )}
      <TextField
        label="Label (optional)"
        name="label"
        defaultValue={product?.label ?? ""}
        maxLength={20}
        hint="A short note on the photo, such as New."
        error={errors.label}
      />
      <TextAreaField
        label="Description"
        name="description"
        defaultValue={product?.description}
        maxLength={1000}
        rows={4}
        required
        error={errors.description}
      />
      <TextAreaField
        label="Details"
        name="details"
        defaultValue={product?.details.join("\n")}
        rows={4}
        required
        hint="One per line."
        error={errors.details}
      />
      <PhotoFields
        photos={product?.photos ?? []}
        errors={errors}
        onRemove={() => {
          setSaved(false);
          setErrors({});
        }}
      />
      <FormAlert>{problem}</FormAlert>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          aria-disabled={saving}
          className="button button-black min-w-40 cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {saving ? "Saving…" : product ? "Save changes" : "Create product"}
        </button>
        <p role="status" className="text-sm font-medium">
          {saved && !saving && "The product is saved."}
          {saving && <span className="sr-only">Saving…</span>}
        </p>
      </div>
    </form>
  );
}
