import Link from "next/link";

const GITHUB_URL = "https://github.com/MUSTAFAALPERENAKCA/ik-danismanlik-saas";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold">Freelance ve küçük ajanslar için AI destekli aday eşleştirme</h1>
      <p className="mt-4 text-lg text-black/60">
        Adaylar CV&apos;lerini doğrudan senin başvuru sayfana yükler, sen pozisyon açtığında AI
        havuzdaki tüm CV&apos;leri otomatik skorlar. Her CV&apos;yi tek tek okumaya son.
      </p>
      <p className="mt-2 text-sm text-black/40">
        Açık kaynak (MIT) — kendi sunucunda barındır, kendi ihtiyacına göre düzenle.
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <Link href="/sign-in" className="rounded bg-black px-6 py-3 text-white">
          Panele Git
        </Link>
        <a href={GITHUB_URL} className="rounded border px-6 py-3">
          GitHub&apos;da İncele
        </a>
      </div>
    </div>
  );
}
