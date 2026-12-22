"use client";

import { useEffect } from "react";
import { settleBag } from "@/app/checkout/actions";
import { refreshBagCount } from "@/components/bag/bag-count";

/**
 * Empties the bag of what was bought when the order page is what finds out that
 * the order was placed. Pages can't change the bag cookie themselves.
 */
export function SettleBag() {
  useEffect(() => {
    void settleBag()
      .then(refreshBagCount)
      // The bag page points to the order until this has worked.
      .catch(() => {});
  }, []);
  return null;
}
