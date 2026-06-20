import Link from "next/link";
import { UserButton, OrganizationSwitcher } from "@clerk/nextjs";

const NAV = [
  { href: "/panel", label: "Genel Bakış" },
  { href: "/panel/pozisyon", label: "Pozisyonlar" },
  { href: "/panel/aday", label: "Aday Havuzu" },
  { href: "/panel/musteri", label: "Müşteriler" },
  { href: "/panel/fatura", label: "Faturalar" },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r border-black/10 p-4 flex flex-col gap-4">
        <OrganizationSwitcher hidePersonal />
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
          <UserButton />
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
