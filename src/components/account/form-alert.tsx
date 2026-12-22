import type { ReactNode } from "react";
import { Icon } from "@/components/site/icons";

/**
 * Error about a whole form. Keep it rendered with nothing inside when there is
 * no error, so screen readers announce the next one.
 */
export function FormAlert({ children }: { children?: ReactNode }) {
  return (
    <div role="alert" className="empty:hidden">
      {children && (
        <div className="flex gap-3 border border-black p-4 text-sm font-medium">
          <Icon name="alert" />
          <p>{children}</p>
        </div>
      )}
    </div>
  );
}
