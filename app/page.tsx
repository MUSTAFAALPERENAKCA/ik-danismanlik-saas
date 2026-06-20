import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold">İK danışmanlık firmanız için AI destekli aday eşleştirme</h1>
      <p className="mt-4 text-lg text-black/60">
        Aday havuzunuzu büyütün, açtığınız her pozisyon için en uygun adayları yapay zeka ile
        otomatik bulun. Her CV&apos;yi tek tek okumaya son.
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <Link href="/sign-up" className="rounded bg-black px-6 py-3 text-white">
          Ücretsiz Dene
        </Link>
        <Link href="/pricing" className="rounded border px-6 py-3">
          Fiyatlandırma
        </Link>
      </div>
    </div>
  );
}
