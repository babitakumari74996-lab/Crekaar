import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { toggleCustomerRoleAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const current = await getSessionUser();
  const rows = await db
    .select({
      id: t.users.id,
      name: t.users.name,
      email: t.users.email,
      phone: t.users.phone,
      role: t.users.role,
      isDemo: t.users.isDemo,
      createdAt: t.users.createdAt,
      orders: sql<number>`(select count(*)::int from orders o where o.user_id = ${t.users.id})`,
      enquiries: sql<number>`(select count(*)::int from custom_enquiries e where e.user_id = ${t.users.id})`,
    })
    .from(t.users)
    .orderBy(desc(t.users.createdAt));
  const isAdmin = current?.role === "admin";

  return (
    <div>
      <h1 className="font-display text-3xl">Customers</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">
        Customer accounts, orders and enquiry counts. Payment card data is never stored on this platform. Staff accounts are
        created by registering normally and assigning a role below (admin only).
      </p>
      <div className="mt-5 overflow-x-auto border border-ink/10">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="bg-stone-soft/60 text-[0.62rem] uppercase tracking-[0.12em] text-graphite">
            <tr><th className="px-3 py-2">Customer</th><th className="px-3 py-2">Joined</th><th className="px-3 py-2">Orders</th><th className="px-3 py-2">Enquiries</th><th className="px-3 py-2">Role</th></tr>
          </thead>
          <tbody className="divide-y divide-ink/10 bg-paper">
            {rows.map((user) => (
              <tr key={user.id}>
                <td className="px-3 py-2">
                  <p className="font-medium">{user.name} {user.isDemo ? <Badge tone="clay">DEMO</Badge> : null}</p>
                  <p className="text-xs text-graphite/70">{user.email} · {user.phone ?? "no phone"}</p>
                </td>
                <td className="px-3 py-2 text-xs">{formatDate(user.createdAt)}</td>
                <td className="px-3 py-2 text-xs tabular-nums">{user.orders}</td>
                <td className="px-3 py-2 text-xs tabular-nums">{user.enquiries}</td>
                <td className="px-3 py-2">
                  {isAdmin && user.id !== current?.id ? (
                    <form action={toggleCustomerRoleAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={user.id} />
                      <label htmlFor={`role-${user.id}`} className="sr-only">Role for {user.name}</label>
                      <select id={`role-${user.id}`} name="role" defaultValue={user.role} className="min-h-9 border border-ink/20 bg-ivory px-2 text-xs">
                        <option value="customer">customer</option>
                        <option value="staff">staff</option>
                        <option value="manager">manager</option>
                        <option value="admin">admin</option>
                      </select>
                      <button type="submit" className="text-[0.62rem] uppercase tracking-[0.1em] underline">Save</button>
                    </form>
                  ) : (
                    <Badge>{user.role}{user.id === current?.id ? " (you)" : ""}</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
