import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCreateExpense } from "@/hooks/useExpenses";
import { dollarsToCents } from "@/lib/format";
import { type CategoryKey, makeCategoryVariant } from "@/types/expense";
import { FileUp, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface ParsedRow {
  date: string;
  amount: string;
  description: string;
  category: CategoryKey;
}

function inferCategory(text: string): CategoryKey {
  const t = text.toLowerCase();
  if (/bus|mtr|train|ferry|transport|octopus|transit|metro|tram/.test(t))
    return "Transport";
  if (
    /food|restaurant|cafe|lunch|dinner|breakfast|supermarket|grocery|eat|drink|bakery/.test(
      t,
    )
  )
    return "Food";
  if (
    /utilities|electric|water|gas|bill|internet|phone|mobile|broadband/.test(t)
  )
    return "Utilities";
  if (/entertainment|movie|cinema|game|theatre|concert|museum|sport/.test(t))
    return "Entertainment";
  return "Other";
}

function parseCSV(raw: string): ParsedRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  // Detect header row and map columns
  const header = lines[0]
    .split(",")
    .map((h) => h.trim().toLowerCase().replace(/["']/g, ""));
  const dateIdx = header.findIndex(
    (h) => h === "date" || h === "transaction date" || h === "trans date",
  );
  const amountIdx = header.findIndex(
    (h) => h === "amount" || h === "debit" || h === "charge",
  );
  const descIdx = header.findIndex(
    (h) =>
      h.includes("desc") ||
      h === "merchant" ||
      h === "details" ||
      h === "memo" ||
      h === "location",
  );

  // Fallback to positional if named headers not found
  const dIdx = dateIdx >= 0 ? dateIdx : 0;
  const aIdx = amountIdx >= 0 ? amountIdx : 1;
  const rIdx = descIdx >= 0 ? descIdx : 2;

  const rows: ParsedRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    if (cols.length < 2) continue;

    const rawDate = cols[dIdx] ?? "";
    const rawAmount = cols[aIdx] ?? "";
    const rawDesc = cols[rIdx] ?? "";

    // Parse date – accept YYYY-MM-DD or DD/MM/YYYY or MM/DD/YYYY
    let parsedDate = rawDate;
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(rawDate)) {
      // Try DD/MM/YYYY (common for Octopus / HK)
      const [d, m, y] = rawDate.split("/");
      parsedDate = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    } else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(rawDate)) {
      const parts = rawDate.split("/");
      parsedDate = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
    }

    // Skip rows with zero or invalid amounts
    const numAmt = Number(rawAmount.replace(/[^0-9.\-]/g, ""));
    if (Number.isNaN(numAmt) || numAmt <= 0) continue;

    rows.push({
      date: parsedDate,
      amount: String(Math.abs(numAmt)),
      description: rawDesc,
      category: inferCategory(rawDesc),
    });
  }

  return rows;
}

const CATEGORY_PILL: Record<CategoryKey, string> = {
  Food: "bg-primary/10 text-primary",
  Transport: "bg-accent/10 text-accent-foreground",
  Utilities: "bg-secondary text-secondary-foreground",
  Entertainment: "bg-muted text-muted-foreground",
  Other: "bg-muted text-muted-foreground",
};

export default function CSVImport() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [parseError, setParseError] = useState("");
  const [importing, setImporting] = useState(false);

  const createMutation = useCreateExpense();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".csv")) {
      setParseError("Please upload a .csv file.");
      setOpen(true);
      setRows([]);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCSV(text);
      if (parsed.length === 0) {
        setParseError(
          "No valid expense rows found. Make sure the file has Date, Amount, and Description columns.",
        );
        setRows([]);
      } else {
        setParseError("");
        setRows(parsed);
      }
      setOpen(true);
    };
    reader.readAsText(file);
    // Reset input so same file can be picked again
    e.target.value = "";
  };

  const handleImport = async () => {
    setImporting(true);
    let successCount = 0;
    let failCount = 0;

    for (const row of rows) {
      const cents = dollarsToCents(row.amount);
      if (cents <= 0n) {
        failCount++;
        continue;
      }
      await new Promise<void>((resolve) => {
        createMutation.mutate(
          {
            amount: cents,
            category: makeCategoryVariant(row.category),
            date: row.date,
            description: row.description,
          },
          {
            onSuccess: () => {
              successCount++;
              resolve();
            },
            onError: () => {
              failCount++;
              resolve();
            },
          },
        );
      });
    }

    setImporting(false);
    setOpen(false);
    setRows([]);

    if (successCount > 0) {
      toast.success(
        `Imported ${successCount} expense${successCount !== 1 ? "s" : ""} successfully!${
          failCount > 0 ? ` (${failCount} failed)` : ""
        }`,
      );
    } else {
      toast.error("Import failed — no expenses could be saved.");
    }
  };

  const handleClose = () => {
    setOpen(false);
    setRows([]);
    setParseError("");
  };

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Import CSV file"
        data-ocid="csv_import.file_input"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => fileRef.current?.click()}
        data-ocid="csv_import.upload_button"
      >
        <FileUp className="w-4 h-4 mr-1.5" />
        Import CSV
      </Button>

      <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
        <DialogContent
          className="max-w-lg max-h-[80vh] flex flex-col"
          data-ocid="csv_import.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {parseError
                ? "Import Error"
                : `Import ${rows.length} Expense${rows.length !== 1 ? "s" : ""}`}
            </DialogTitle>
            <DialogDescription>
              {parseError
                ? parseError
                : "Review the parsed rows below and confirm to bulk-insert them into your expense history."}
            </DialogDescription>
          </DialogHeader>

          {!parseError && rows.length > 0 && (
            <div className="overflow-y-auto flex-1 rounded-lg border border-border/60 divide-y divide-border/40">
              {rows.map((row, i) => (
                <div
                  key={`${row.date}-${row.description}-${i}`}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm"
                  data-ocid={`csv_import.item.${i + 1}`}
                >
                  <span className="text-muted-foreground text-xs w-20 shrink-0">
                    {row.date}
                  </span>
                  <span className="flex-1 truncate text-foreground">
                    {row.description || "—"}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                      CATEGORY_PILL[row.category]
                    }`}
                  >
                    {row.category}
                  </span>
                  <span className="font-semibold text-foreground shrink-0">
                    ${row.amount}
                  </span>
                </div>
              ))}
            </div>
          )}

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              disabled={importing}
              data-ocid="csv_import.cancel_button"
            >
              <X className="w-4 h-4 mr-1.5" />
              Cancel
            </Button>
            {!parseError && rows.length > 0 && (
              <Button
                type="button"
                onClick={handleImport}
                disabled={importing}
                data-ocid="csv_import.confirm_button"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    Importing…
                  </>
                ) : (
                  `Import ${rows.length} row${rows.length !== 1 ? "s" : ""}`
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
