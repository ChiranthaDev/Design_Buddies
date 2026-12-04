import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireAdmin } from "@/lib/auth";
import { listLeads, type Lead } from "@/lib/leads";
import { intlPhone } from "@/lib/site";
import { deleteLead, setLeadStatus } from "../actions";

const rows: { key: keyof Lead; label: string }[] = [
  { key: "services", label: "Interested in" },
  { key: "designs", label: "Saved designs" },
  { key: "area", label: "Area" },
  { key: "property", label: "Property" },
  { key: "size", label: "Size" },
  { key: "budget", label: "Budget" },
  { key: "timeline", label: "Start" },
  { key: "contact_by", label: "Contact by" },
  { key: "notes", label: "Notes" },
];

const statusStyle = {
  new: "bg-sand text-ink",
  contacted: "bg-green text-white",
  done: "bg-linen text-muted",
};
const pill =
  "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold hover:border-green";

const when = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Colombo",
});

export default async function EnquiriesPage() {
  await requireAdmin();
  const leads = await listLeads();
  return (
    <>
      <h1 className="heading mb-6">Enquiries</h1>
      {leads.length === 0 && (
        <p className="rounded-card border border-line bg-white p-8 text-muted">
          No enquiries yet. Requests from the website will appear here.
        </p>
      )}
      <ul className="flex flex-col gap-4">
        {leads.map((lead) => (
          <li key={lead.id} className="rounded-card border border-line bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold">{lead.name}</h2>
              <span
                className={`rounded-full px-3 py-0.5 text-sm font-semibold capitalize ${statusStyle[lead.status]}`}
              >
                {lead.status}
              </span>
              <span className="text-sm text-muted">
                {lead.kind === "callback" ? "Callback request" : "Quote request"} ·{" "}
                {when.format(new Date(`${lead.created_at.replace(" ", "T")}Z`))}
              </span>
            </div>
            <dl className="my-4 grid gap-x-6 gap-y-1 sm:grid-cols-[8rem_1fr]">
              {rows
                .filter((r) => lead[r.key])
                .map((r) => (
                  <div key={r.key} className="contents">
                    <dt className="text-sm text-muted">{r.label}</dt>
                    <dd className="wrap-anywhere whitespace-pre-line">{lead[r.key]}</dd>
                  </div>
                ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${lead.phone}`} className={pill}>
                Call {lead.phone}
              </a>
              <a
                href={`https://wa.me/${intlPhone(lead.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={pill}
              >
                WhatsApp
              </a>
              {lead.email && (
                <a href={`mailto:${lead.email}`} className={`${pill} wrap-anywhere`}>
                  {lead.email}
                </a>
              )}
              {(["new", "contacted", "done"] as const)
                .filter((s) => s !== lead.status)
                .map((s) => (
                  <form key={s} action={setLeadStatus.bind(null, lead.id, s)}>
                    <button type="submit" className={`${pill} text-green`}>
                      Mark as {s}
                    </button>
                  </form>
                ))}
              <form action={deleteLead.bind(null, lead.id)}>
                <ConfirmButton message={`Delete the enquiry from ${lead.name}? This cannot be undone.`}>
                  Delete
                </ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
