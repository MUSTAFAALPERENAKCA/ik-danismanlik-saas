import { auth } from "@clerk/nextjs/server";

/**
 * Panel route'larının/server action'larının oturum açılmış olduğunu garanti etmesi için.
 * DEMO_MODE=true iken (sahte verilerle ekran görüntüsü/deneme amaçlı) auth kontrolü atlanır.
 */
export async function requireAuth(): Promise<void> {
  if (process.env.DEMO_MODE === "true") return;

  const { userId } = await auth();
  if (!userId) {
    throw new Error("Oturum açılmamış.");
  }
}
