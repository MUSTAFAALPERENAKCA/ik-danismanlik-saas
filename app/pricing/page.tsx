const PLANS = [
  { name: "Starter", price: "$99/ay", features: ["1 danışman", "Aylık 10 aktif pozisyon", "AI eşleştirme"] },
  { name: "Pro", price: "$249/ay", features: ["5 danışmana kadar", "Sınırsız pozisyon", "AI eşleştirme + öncelikli destek"] },
  { name: "Agency", price: "$499/ay", features: ["Sınırsız kullanıcı", "Özel subdomain & marka", "Öncelikli destek"] },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-24">
      <h1 className="text-center text-3xl font-semibold">Fiyatlandırma</h1>
      <div className="mt-10 grid grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <div key={plan.name} className="rounded border border-black/10 p-6">
            <h2 className="text-lg font-medium">{plan.name}</h2>
            <p className="mt-1 text-2xl font-semibold">{plan.price}</p>
            <ul className="mt-4 space-y-2 text-sm text-black/60">
              {plan.features.map((f) => (
                <li key={f}>· {f}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
