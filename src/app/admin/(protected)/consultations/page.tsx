import { desc } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { StatusUpdateForm } from "@/components/admin/forms";
import { Badge } from "@/components/ui";
import { CONSULTATION_STATUSES } from "@/lib/order-status";
import { formatDateTime, whatsappHref } from "@/lib/utils";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminConsultationsPage() {
  const [rows, settings] = await Promise.all([
    db.select().from(t.consultationRequests).orderBy(desc(t.consultationRequests.createdAt)),
    getSettings(),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl">Consultation requests</h1>
      <p className="mt-2 max-w-2xl text-sm text-graphite">
        Requests received from the consultation form. They are requests, not bookings — availability is confirmed by the team.
        Calendar integration is AWAITING CONFIGURATION.
      </p>
      <ul className="mt-6 space-y-4">
        {rows.map((request) => (
          <li key={request.id} className="border border-ink/10 bg-paper p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{request.referenceNumber} · {request.serviceType}</p>
                <p className="text-xs text-graphite/70">
                  {formatDateTime(request.createdAt)} · {request.name} · {request.phone} · {request.email}
                </p>
              </div>
              <Badge tone="brass">{request.status}</Badge>
            </div>
            <dl className="mt-2 grid gap-1 text-xs text-graphite/80 sm:grid-cols-2">
              <div>Project: {request.projectType} · City: {request.city}</div>
              <div>Preferred: {request.preferredDate} · {request.preferredTimeSlot}</div>
              <div>Budget: {request.budgetRange ?? "Not provided"}</div>
            </dl>
            {request.requirements ? <p className="mt-2 text-sm text-graphite">{request.requirements}</p> : null}
            <a
              href={whatsappHref(`Hi Crekaar, following up on consultation request ${request.referenceNumber} (${request.serviceType}).`, settings.whatsapp_number)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs underline"
            >
              WhatsApp follow-up
            </a>
            <StatusUpdateForm id={request.id} type="consultation" current={request.status} options={CONSULTATION_STATUSES} notes={request.notes} />
          </li>
        ))}
        {rows.length === 0 ? <li className="border border-dashed border-ink/20 p-6 text-sm text-graphite">No consultation requests yet.</li> : null}
      </ul>
    </div>
  );
}
