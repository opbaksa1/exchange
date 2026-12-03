import type { Metadata } from "next";
import "../globals.css";
import { AdminNav } from "@/components/admin/AdminNav";
import { isAdminSession } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "어드민",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * 어드민 전용 루트 레이아웃.
 * 사이트용 Head/Body/Footer 커스텀 코드와 리모컨은 여기에 주입되지 않으므로,
 * 잘못된 코드를 저장해도 어드민은 항상 접근·복구 가능합니다.
 */
export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdminSession();
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">
        {authed ? (
          <div className="md:flex">
            <AdminNav />
            <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-5 py-8">{children}</main>
          </div>
        ) : (
          <main className="grid min-h-screen place-items-center px-5">{children}</main>
        )}
      </body>
    </html>
  );
}
