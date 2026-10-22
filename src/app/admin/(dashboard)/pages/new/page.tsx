import type { Metadata } from "next";

import { NewRecordForm } from "@/components/admin/content/new-record-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New page" };

export default async function NewPagePage() {
  await requireUser();
  return (
    <>
      <PageHeader
        title="New page"
        description="Generic pages are built from sections, e.g. legal pages, campaign or location pages. It starts as a draft."
      />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        <NewRecordForm kind="page" />
      </div>
    </>
  );
}
