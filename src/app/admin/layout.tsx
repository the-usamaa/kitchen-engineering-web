import type { Metadata } from "next";

import { adminFonts } from "@/app/fonts";
import { ToastProvider } from "@/components/admin/toast-provider";

export const metadata: Metadata = {
  title: { template: "%s · Admin", default: "Admin" },
  robots: { index: false, follow: false },
  // same-origin (not no-referrer): keeps reset tokens out of outbound Referer headers while
  // still sending a real Origin, which Server Action CSRF checks need for no-JS form posts.
  referrer: "same-origin",
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className={`${adminFonts} admin-root flex min-h-full flex-1 flex-col`}>
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
