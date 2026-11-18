import type { Metadata } from "next";

import { NewRecordForm } from "@/components/admin/content/new-record-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewBlogPostPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="New post" description="Starts as a draft; write it on the next screen." />
      <div className="border-border bg-surface max-w-xl rounded-lg border p-5 sm:p-6">
        <NewRecordForm kind="blogPost" />
      </div>
    </>
  );
}
