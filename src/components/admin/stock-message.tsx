import type { StockResult } from "@/app/admin/inventory/actions";
import { Icon } from "@/components/site/icons";

type StockMessageProps = {
  id: string;
  /** Leave out while there is nothing to say, so the next one is announced. */
  result?: StockResult;
};

/** What happened to a stock change, under the form that made it. */
export function StockMessage({ id, result }: StockMessageProps) {
  return (
    <div id={id} role="status" className="max-w-64 text-sm">
      {result && (
        <p className="mt-2 flex gap-2 font-medium">
          {!result.ok && <Icon name="alert" />}
          {result.message}
        </p>
      )}
    </div>
  );
}
