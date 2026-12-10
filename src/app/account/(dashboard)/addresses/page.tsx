import { eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { AddressManager } from "@/components/account/address-manager";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const user = await getSessionUser();
  if (!user) return null;
  const rows = await db.select().from(addresses).where(eq(addresses.userId, user.id)).orderBy(addresses.id);
  return (
    <div>
      <AddressManager
        addresses={rows.map((a) => ({
          id: a.id,
          fullName: a.fullName,
          phone: a.phone,
          email: a.email,
          line1: a.line1,
          line2: a.line2,
          landmark: a.landmark,
          city: a.city,
          state: a.state,
          pincode: a.pincode,
          type: a.type,
          isDefault: a.isDefault,
        }))}
      />
    </div>
  );
}
