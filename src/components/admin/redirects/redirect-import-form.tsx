"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ChangeEvent, type FormEvent } from "react";

import { useToast } from "@/components/admin/toast-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { controlClass, describedBy, FormControl } from "@/components/ui/form-control";
import { importRedirectsAction } from "@/lib/admin/redirect-actions";

const MAX_FILE_BYTES = 1024 * 1024;

/**
 * Paste rows or load a .csv/.txt file into the box, then import. Every bad row is
 * listed (the schema form only shows one message per field), and nothing is saved
 * until all rows are valid.
 */
export function RedirectImportForm() {
  const id = useId();
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState("");
  const [problems, setProblems] = useState<{ summary: string; lines: string[] } | null>(null);
  const [pending, startTransition] = useTransition();

  const loadFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast("error", "That file is larger than 1 MB.");
      return;
    }
    setRows(await file.text());
    setProblems(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await importRedirectsAction({ rows });
      if (result.ok) {
        const { created, updated } = result.data;
        router.push(`/admin/redirects?imported=${created}&updated=${updated}`);
        return;
      }
      setProblems({ summary: result.error, lines: result.fieldErrors?.rows ?? [] });
      toast("error", result.error);
    });
  };

  const help =
    "One redirect per line: old path, new path, and optionally 301 or 302. Comma or tab separated, so you can paste straight from a spreadsheet. A header row is skipped.";

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <FormControl id={id} label="Rows" help={help} error={problems ? problems.summary : undefined}>
        <textarea
          id={id}
          value={rows}
          onChange={(e) => setRows(e.target.value)}
          rows={14}
          spellCheck={false}
          placeholder={
            "from,to,status\n/old-page,/about\n/shop/deck-oven,/products/deck-ovens/deck-oven,301"
          }
          className={`${controlClass} py-2 font-mono text-xs`}
          {...describedBy(id, help, problems?.summary)}
        />
      </FormControl>

      {problems && problems.lines.length > 0 && (
        <Alert tone="error">
          <ul className="list-disc space-y-1 pl-5">
            {problems.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" pending={pending} disabled={!rows.trim()}>
          Import redirects
        </Button>
        <label className="border-border bg-surface hover:bg-surface-muted focus-within:outline-focus inline-flex min-h-10 cursor-pointer items-center rounded-md border px-4 text-sm font-medium focus-within:outline-2 focus-within:outline-offset-2">
          Load a CSV file
          <input
            type="file"
            accept=".csv,.txt,.tsv,text/csv,text/plain"
            onChange={loadFile}
            className="sr-only"
          />
        </label>
      </div>
    </form>
  );
}
