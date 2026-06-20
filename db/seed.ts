import { db } from "./index";
import { organizations, clients, positions, candidates, applications, invoices } from "./schema";

async function main() {
  console.log("Seed başlıyor...");

  const [org] = await db
    .insert(organizations)
    .values({
      clerkOrgId: "demo_org",
      name: "Kadro Danışmanlık",
      subdomain: "kadro",
      plan: "pro",
      subscriptionStatus: "active",
    })
    .returning();

  const [istanbulTeknoloji, finansApp, lojistikAS] = await db
    .insert(clients)
    .values([
      {
        organizationId: org.id,
        name: "İstanbul Teknoloji A.Ş.",
        industry: "Yazılım",
        size: "80-120 kişi",
        contactName: "Burak Yılmaz",
        contactEmail: "burak.yilmaz@istanbulteknoloji.com",
        contactPhone: "0532 111 22 33",
      },
      {
        organizationId: org.id,
        name: "FinansApp",
        industry: "Fintech",
        size: "30-50 kişi",
        contactName: "Selin Kaya",
        contactEmail: "selin.kaya@finansapp.io",
        contactPhone: "0533 222 33 44",
      },
      {
        organizationId: org.id,
        name: "Lojistik A.Ş.",
        industry: "Lojistik",
        size: "200+ kişi",
        contactName: "Murat Demir",
        contactEmail: "murat.demir@lojistikas.com.tr",
        contactPhone: "0534 333 44 55",
      },
    ])
    .returning();

  const [seniorFrontend, dataScientist, satisMuduru] = await db
    .insert(positions)
    .values([
      {
        organizationId: org.id,
        clientId: istanbulTeknoloji.id,
        title: "Senior Frontend Developer",
        seniority: "Senior",
        location: "İstanbul",
        remote: "hibrit",
        salaryMin: 90000,
        salaryMax: 130000,
        currency: "TL",
        description:
          "Yoğun trafikli bir SaaS ürününün frontend ekibine katılacak, React/Next.js ile component mimarisi kuracak senior bir geliştirici arıyoruz.",
        requirements: [
          "5+ yıl React deneyimi",
          "TypeScript",
          "Next.js",
          "Performans optimizasyonu deneyimi",
        ],
        niceToHave: ["GraphQL", "Design system deneyimi", "Takım liderliği"],
        status: "aktif",
        feePct: 15,
      },
      {
        organizationId: org.id,
        clientId: finansApp.id,
        title: "Data Scientist",
        seniority: "Mid-Senior",
        location: "İstanbul (Uzaktan)",
        remote: "uzaktan",
        salaryMin: 80000,
        salaryMax: 120000,
        currency: "TL",
        description:
          "Kredi skorlama modelleri üzerinde çalışacak, Python/SQL ile büyük veri setlerini işleyebilen bir data scientist arıyoruz.",
        requirements: ["Python", "SQL", "Makine öğrenmesi modelleri", "3+ yıl deneyim"],
        niceToHave: ["Fintech deneyimi", "AWS Sagemaker", "A/B test deneyimi"],
        status: "aktif",
        feePct: 18,
      },
      {
        organizationId: org.id,
        clientId: lojistikAS.id,
        title: "Bölge Satış Müdürü",
        seniority: "Senior",
        location: "Ankara",
        remote: "ofis",
        salaryMin: 70000,
        salaryMax: 95000,
        currency: "TL",
        description: "Orta Anadolu bölgesinde lojistik hizmetlerinin satışından sorumlu olacak.",
        requirements: ["7+ yıl B2B satış deneyimi", "Lojistik sektörü bilgisi", "Ekip yönetimi"],
        niceToHave: ["CRM araçları", "İngilizce"],
        status: "kapandi",
        feePct: 12,
      },
    ])
    .returning();

  const candidateData = [
    {
      firstName: "Ahmet",
      lastName: "Kara",
      email: "ahmet.kara@example.com",
      phone: "0541 123 45 67",
      linkedinUrl: "linkedin.com/in/ahmetkara",
      currentTitle: "Senior Frontend Developer",
      currentCompany: "Trendyol",
      yearsExperience: 6,
      skills: ["React", "TypeScript", "Next.js", "GraphQL", "Performans Optimizasyonu"],
      education: "Boğaziçi Üniversitesi, Bilgisayar Mühendisliği",
      source: "self-apply" as const,
      cvText:
        "Ahmet Kara - Senior Frontend Developer. 6 yıllık deneyim, Trendyol'da büyük ölçekli React uygulamaları geliştirdi. TypeScript, Next.js, GraphQL ve performans optimizasyonu konusunda uzman. Takım liderliği deneyimi mevcut.",
    },
    {
      firstName: "Zeynep",
      lastName: "Aydın",
      email: "zeynep.aydin@example.com",
      phone: "0542 234 56 78",
      linkedinUrl: "linkedin.com/in/zeynepaydin",
      currentTitle: "Frontend Developer",
      currentCompany: "Hepsiburada",
      yearsExperience: 3,
      skills: ["React", "JavaScript", "CSS", "Redux"],
      education: "ODTÜ, Bilgisayar Mühendisliği",
      source: "self-apply" as const,
      cvText:
        "Zeynep Aydın - Frontend Developer. 3 yıllık deneyim, Hepsiburada'da React ile e-ticaret arayüzleri geliştirdi. TypeScript bilgisi sınırlı, öğrenmeye açık.",
    },
    {
      firstName: "Mert",
      lastName: "Şahin",
      email: "mert.sahin@example.com",
      phone: "0543 345 67 89",
      linkedinUrl: "linkedin.com/in/mertsahin",
      currentTitle: "Lead Frontend Engineer",
      currentCompany: "Getir",
      yearsExperience: 8,
      skills: ["React", "TypeScript", "Next.js", "Design Systems", "Mentorluk"],
      education: "İTÜ, Bilgisayar Mühendisliği",
      source: "manual" as const,
      cvText:
        "Mert Şahin - Lead Frontend Engineer. 8 yıllık deneyim, Getir'de 6 kişilik frontend ekibine liderlik etti. Design system kurdu, performans optimizasyonu projelerine öncülük etti. Next.js ve TypeScript'te uzman.",
    },
    {
      firstName: "Elif",
      lastName: "Yıldız",
      email: "elif.yildiz@example.com",
      phone: "0544 456 78 90",
      linkedinUrl: "linkedin.com/in/elifyildiz",
      currentTitle: "Data Scientist",
      currentCompany: "Akbank",
      yearsExperience: 4,
      skills: ["Python", "SQL", "Scikit-learn", "Kredi Skorlama", "AWS"],
      education: "Koç Üniversitesi, Endüstri Mühendisliği",
      source: "self-apply" as const,
      cvText:
        "Elif Yıldız - Data Scientist. 4 yıldır Akbank'ta kredi risk modelleri geliştiriyor. Python, SQL ve scikit-learn konusunda deneyimli. Fintech sektöründe çalışma tecrübesi var, AWS Sagemaker kullanıyor.",
    },
    {
      firstName: "Can",
      lastName: "Öztürk",
      email: "can.ozturk@example.com",
      phone: "0545 567 89 01",
      linkedinUrl: "linkedin.com/in/canozturk",
      currentTitle: "Junior Data Analyst",
      currentCompany: "Migros",
      yearsExperience: 1,
      skills: ["Excel", "SQL", "Power BI"],
      education: "Marmara Üniversitesi, İstatistik",
      source: "self-apply" as const,
      cvText:
        "Can Öztürk - Junior Data Analyst. 1 yıllık deneyim, Migros'ta satış raporlama ve dashboard hazırlama. SQL ve Power BI kullanıyor, makine öğrenmesi konusunda deneyimi yok.",
    },
    {
      firstName: "Deniz",
      lastName: "Arslan",
      email: "deniz.arslan@example.com",
      phone: "0546 678 90 12",
      linkedinUrl: "linkedin.com/in/denizarslan",
      currentTitle: "Senior Data Scientist",
      currentCompany: "Garanti BBVA",
      yearsExperience: 7,
      skills: ["Python", "SQL", "Makine Öğrenmesi", "Kredi Skorlama", "A/B Test", "AWS Sagemaker"],
      education: "Boğaziçi Üniversitesi, Matematik",
      source: "manual" as const,
      cvText:
        "Deniz Arslan - Senior Data Scientist. 7 yıllık deneyim, Garanti BBVA'da kredi skorlama ve dolandırıcılık tespiti modelleri kurdu. Fintech sektöründe uzun süre çalıştı, A/B test ve AWS Sagemaker deneyimi mevcut.",
    },
    {
      firstName: "Burcu",
      lastName: "Çelik",
      email: "burcu.celik@example.com",
      phone: "0547 789 01 23",
      linkedinUrl: "linkedin.com/in/burcucelik",
      currentTitle: "Bölge Satış Müdürü",
      currentCompany: "Aras Kargo",
      yearsExperience: 9,
      skills: ["B2B Satış", "Lojistik", "Ekip Yönetimi", "CRM"],
      education: "Gazi Üniversitesi, İşletme",
      source: "self-apply" as const,
      cvText:
        "Burcu Çelik - Bölge Satış Müdürü. 9 yıldır lojistik sektöründe B2B satış yapıyor, Aras Kargo'da 12 kişilik satış ekibini yönetiyor. CRM araçlarına hakim, Orta Anadolu bölgesinde geniş müşteri ağı var.",
    },
    {
      firstName: "Kerem",
      lastName: "Doğan",
      email: "kerem.dogan@example.com",
      phone: "0548 890 12 34",
      linkedinUrl: "linkedin.com/in/keremdogan",
      currentTitle: "Full Stack Developer",
      currentCompany: "Yemeksepeti",
      yearsExperience: 5,
      skills: ["React", "Node.js", "TypeScript", "PostgreSQL"],
      education: "Sabancı Üniversitesi, Bilgisayar Bilimleri",
      source: "manual" as const,
      cvText:
        "Kerem Doğan - Full Stack Developer. 5 yıllık deneyim, hem backend hem frontend tarafında çalışıyor. React ve Node.js ile uçtan uca özellik geliştirme tecrübesi var, performans optimizasyonu konusunda orta seviye.",
    },
  ];

  const insertedCandidates = await db
    .insert(candidates)
    .values(candidateData.map((c) => ({ ...c, organizationId: org.id })))
    .returning();

  const byName = (first: string) => insertedCandidates.find((c) => c.firstName === first)!;

  await db.insert(applications).values([
    {
      organizationId: org.id,
      positionId: seniorFrontend.id,
      candidateId: byName("Mert").id,
      aiScore: 94,
      aiReasoning:
        "Aday, gerekli tüm teknolojilerde (React, TypeScript, Next.js) güçlü ve fazlasıyla deneyimli. Senior seviyenin üstünde, takım liderliği ve design system deneyimi ek artı.",
      status: "gorusme",
    },
    {
      organizationId: org.id,
      positionId: seniorFrontend.id,
      candidateId: byName("Ahmet").id,
      aiScore: 89,
      aiReasoning:
        "Tüm temel gereksinimleri karşılıyor, 6 yıllık deneyimi senior seviyeye uygun. GraphQL deneyimi pozisyonun nice-to-have kriterini de karşılıyor.",
      status: "shortlist",
    },
    {
      organizationId: org.id,
      positionId: seniorFrontend.id,
      candidateId: byName("Kerem").id,
      aiScore: 71,
      aiReasoning:
        "Frontend becerileri yeterli ancak TypeScript ve performans optimizasyonu konusunda derinlik sınırlı; full stack profili pozisyonun ihtiyacından biraz farklı.",
      status: "shortlist",
    },
    {
      organizationId: org.id,
      positionId: seniorFrontend.id,
      candidateId: byName("Zeynep").id,
      aiScore: 48,
      aiReasoning:
        "React deneyimi var ancak TypeScript bilgisi sınırlı ve senior seviye için gereken deneyim yılına henüz ulaşmamış.",
      status: "aday",
    },
    {
      organizationId: org.id,
      positionId: dataScientist.id,
      candidateId: byName("Deniz").id,
      aiScore: 96,
      aiReasoning:
        "Fintech sektöründe doğrudan kredi skorlama deneyimi var, AWS Sagemaker ve A/B test bilgisi pozisyonun tüm nice-to-have kriterlerini karşılıyor.",
      status: "teklif",
    },
    {
      organizationId: org.id,
      positionId: dataScientist.id,
      candidateId: byName("Elif").id,
      aiScore: 85,
      aiReasoning:
        "Fintech ve kredi skorlama deneyimi mevcut, AWS kullanıyor. Deneyim yılı mid-senior aralığının alt sınırında.",
      status: "shortlist",
    },
    {
      organizationId: org.id,
      positionId: dataScientist.id,
      candidateId: byName("Can").id,
      aiScore: 32,
      aiReasoning:
        "SQL bilgisi var ancak makine öğrenmesi modelleri konusunda deneyimi yok, junior seviyede ve pozisyonun temel gereksinimini karşılamıyor.",
      status: "red",
      rejectReason: "Makine öğrenmesi deneyimi yetersiz",
    },
  ]);

  await db.insert(applications).values({
    organizationId: org.id,
    positionId: dataScientist.id,
    candidateId: byName("Deniz").id,
    aiScore: 96,
    aiReasoning: "İşe başlama onaylandı, başarı ücreti faturası kesilecek.",
    status: "ise-baslama",
    offerAmount: 110000,
    startDate: "2026-07-01",
  });

  await db.insert(invoices).values([
    {
      organizationId: org.id,
      positionId: satisMuduru.id,
      amount: 136800,
      status: "odendi",
      paidAt: new Date("2026-05-15"),
    },
    {
      organizationId: org.id,
      positionId: dataScientist.id,
      amount: 237600,
      status: "kesildi",
    },
  ]);

  console.log("Seed tamamlandı:", {
    organization: org.name,
    clients: 3,
    positions: 3,
    candidates: insertedCandidates.length,
  });
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
