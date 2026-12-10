import { ProfileForm } from "@/components/account/profile-form";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) return null;
  return (
    <div>
      <h2 className="font-display text-2xl">Profile</h2>
      <p className="mt-1 text-sm text-graphite">Keep your contact details current so we can reach you about orders and enquiries.</p>
      <div className="mt-6">
        <ProfileForm name={user.name} phone={user.phone} email={user.email} />
      </div>
    </div>
  );
}
