import { useEffect, useState } from "react";
import { api } from "../../services/api.js";
import Icon from "../../components/ui/Icon.jsx";

const STATUS_TABS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
  { value: "", label: "All" },
];

const STATUS_TONE = {
  new: "text-amber-700 bg-amber-50",
  contacted: "text-sky-700 bg-sky-50",
  closed: "text-neutral-600 bg-neutral-100",
};

const when = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** "Get in touch" form submissions from the store. */
export default function AdminEnquiries() {
  const [statusFilter, setStatusFilter] = useState("new");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .get(`/admin/enquiries${statusFilter ? `?status=${statusFilter}` : ""}`)
      .then((res) => !cancelled && setItems(res.data))
      .catch((err) => !cancelled && setError(err.message || "Couldn't load enquiries."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  async function setStatus(item, status) {
    setBusyId(item.id);
    setError("");
    try {
      const res = await api.patch(`/admin/enquiries/${item.id}/status`, { status });
      setItems((prev) =>
        statusFilter && status !== statusFilter ? prev.filter((i) => i.id !== item.id) : prev.map((i) => (i.id === item.id ? res.data : i))
      );
    } catch (err) {
      setError(err.message || "Couldn't update this enquiry.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-neutral-900">Enquiries</h2>
          <p className="mt-1 text-sm text-neutral-500">Messages from the store&apos;s &ldquo;Get in touch&rdquo; form. Call back, then mark them done.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setStatusFilter(t.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === t.value ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <Icon name="circleExclamation" className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16 text-neutral-400">
          <Icon name="spinner" className="animate-spin text-[28px]" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 py-16 text-center text-sm text-neutral-500">
          No {statusFilter || ""} enquiries.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((e) => (
            <li key={e.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-900">{e.name}</p>
                  <p className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600">
                    <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline">
                      <Icon name="call" className="text-[15px]" />
                      {e.phone}
                    </a>
                    {e.email && (
                      <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1 break-all hover:underline">
                        <Icon name="envelope" className="text-[15px]" />
                        {e.email}
                      </a>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 font-medium text-neutral-700">{e.type}</span>
                  <span className={`rounded-full px-2.5 py-1 font-semibold capitalize ${STATUS_TONE[e.status]}`}>{e.status}</span>
                </div>
              </div>
              {e.message && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-700">{e.message}</p>}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                <span className="text-xs text-neutral-400">{when(e.created_at)}</span>
                <div className="flex flex-wrap gap-2">
                  {["new", "contacted", "closed"]
                    .filter((s) => s !== e.status)
                    .map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busyId === e.id}
                        onClick={() => setStatus(e, s)}
                        className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium capitalize text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                      >
                        Mark {s}
                      </button>
                    ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
