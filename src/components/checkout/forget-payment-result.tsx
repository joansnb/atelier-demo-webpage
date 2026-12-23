"use client";

import { useEffect } from "react";

/**
 * Takes the payment result out of the address once it has been shown, so that
 * reloading or changing the bag doesn't show old news.
 */
export function ForgetPaymentResult() {
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return null;
}
