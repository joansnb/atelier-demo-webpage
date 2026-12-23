import type { ReactNode } from "react";
import { Icon } from "@/components/site/icons";

type FormAlertProps = {
  children?: ReactNode;
  /** "info" is for good or neutral news: no icon, and read out less urgently. */
  tone?: "problem" | "info";
};

/**
 * Message about a whole form. Keep it rendered with nothing inside when there
 * is none, so screen readers announce the next one.
 */
export function FormAlert({ children, tone = "problem" }: FormAlertProps) {
  return (
    <div
      role={tone === "problem" ? "alert" : "status"}
      className="empty:hidden"
    >
      {children && (
        <div className="flex gap-3 border border-black p-4 text-sm font-medium">
          {tone === "problem" && <Icon name="alert" />}
          <p>{children}</p>
        </div>
      )}
    </div>
  );
}
