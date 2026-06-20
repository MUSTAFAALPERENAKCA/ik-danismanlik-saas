import Link from "next/link";
import { UserButton, OrganizationSwitcher } from "@clerk/nextjs";

const NAV = [
  { href: "/panel", label: "Genel Bakış" },
  { href: "/panel/pozisyon", label: "Pozisyonlar" },
  { href: "/panel/aday", label: "Aday Havuzu" },
  { href: "/panel/musteri", label: "Müşteriler" },
  { href: "/panel/fatura", label: "Faturalar" },
];

const isDemoMode = process.env.DEMO_MODE === "true";

// DEMO_MODE'da requireOrgId() Clerk'in headers/cookies tabanlı auth()'unu çağırmadığı için
// Next.js bu segmenti statik üretmeye çalışabilir — bu, build zamanında DB'ye erişip o anki
// veriyi sayfaya gömer. force-dynamic, her istekte taze veri çekilmesini garantiler.
export const dynamic = "force-dynamic";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r border-black/10 p-4 flex flex-col gap-4">
        {isDemoMode ? (
          <div className="rounded border border-black/10 px-3 py-2 text-sm font-medium">
            Kadro Danışmanlık
          </div>
        ) : (
          <OrganizationSwitcher hidePersonal />
        )}
        <nav className="flex flex-col gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded px-3 py-2 text-sm hover:bg-black/5"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          {isDemoMode ? (
            <div className="flex items-center gap-2 rounded px-3 py-2 text-sm text-black/60">
              <div className="h-6 w-6 rounded-full bg-black/10" />
              Ayşe Demir
            </div>
          ) : (
            <UserButton />
          )}
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
