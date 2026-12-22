"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/site/icons";

/** Search field filled from the URL. Needs a Suspense boundary around it. */
export function SearchForm() {
  const query = useSearchParams().get("q") ?? "";
  return <SearchField query={query} />;
}

export function SearchField({ query = "" }: { query?: string }) {
  const input = useRef<HTMLInputElement>(null);

  // Keeps the field in step with the back button and the clear link.
  useEffect(() => {
    if (input.current) input.current.value = query;
  }, [query]);

  return (
    <Form
      action="/search"
      role="search"
      className="flex max-w-3xl items-center border-b border-black focus-within:shadow-[0_1px_0_black]"
    >
      <input
        ref={input}
        type="search"
        name="q"
        defaultValue={query}
        autoFocus={!query}
        required
        maxLength={80}
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Search products"
        placeholder="Try wool, bags or black"
        className="h-12 min-w-0 flex-1 appearance-none bg-transparent text-base outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <Link
          href="/search"
          aria-label="Clear search"
          onClick={() => input.current?.focus()}
          className="flex size-11 shrink-0 items-center justify-center"
        >
          <Icon name="close" />
        </Link>
      )}
      <SubmitButton />
    </Form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="flex h-12 min-w-24 shrink-0 cursor-pointer items-center justify-end text-xs font-bold uppercase underline-offset-4 hover:underline"
    >
      {pending ? "Searching" : "Search"}
    </button>
  );
}
