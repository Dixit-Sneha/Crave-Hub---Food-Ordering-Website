import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProfileSettingsForm } from "@/components/ProfileSettingsForm";

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true, defaultAddress: true },
  });

  if (!user) redirect("/login");

  return (
    <div>
      <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Saved Delivery Address</h1>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem" }}>
        This address is automatically suggested when you check out.
      </p>
      <ProfileSettingsForm
        initialName={user.name ?? ""}
        email={user.email ?? ""}
        initialPhone={user.phone ?? ""}
        initialAddress={user.defaultAddress ?? ""}
        focusSection="address"
      />
    </div>
  );
}
