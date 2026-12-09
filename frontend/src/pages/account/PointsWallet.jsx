import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import { usePointsWallet } from "../../hooks/usePointsWallet.js";
import { formatPrice } from "../../utils/formatPrice.js";

const TYPE_LABEL = {
  earned: { text: "Earned", tone: "text-emerald-600" },
  redeemed: { text: "Used", tone: "text-neutral-700" },
  refunded: { text: "Returned", tone: "text-emerald-600" },
  reversed: { text: "Taken back", tone: "text-rose-600" },
  adjusted: { text: "Adjusted", tone: "text-neutral-700" },
};

/** Account → IC Points: balance, how points work, and every change. */
export default function PointsWallet() {
  const { balance, rules, history, loading } = usePointsWallet();
  const name = rules.name || "IC Points";
  const canUse = balance >= rules.minRedeem;
  const usable = Math.floor(balance / rules.redeemStep) * rules.redeemStep;

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-neutral-900">{name}</h2>
      <p className="mt-1 text-sm text-neutral-500">Your rewards wallet — earn on every order, spend on the next one.</p>

      <div className="mt-6 overflow-hidden rounded-2xl bg-[#27235F] p-6 text-white">
        <div className="flex items-center gap-2 text-sm text-white/70">
          <Icon name="wallet" className="text-[18px]" /> Available balance
        </div>
        <p className="mt-2 font-display text-4xl font-bold">
          {loading ? "…" : balance.toLocaleString("en-IN")}
          <span className="ml-2 text-lg font-semibold text-white/80">points</span>
        </p>
        <p className="mt-1 text-sm text-white/80">
          Worth {formatPrice(balance * rules.pointValue)}
          {!loading &&
            (canUse
              ? ` · you can use ${usable} at checkout`
              : ` · collect ${rules.minRedeem - balance} more to start using them`)}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <p className="flex items-center gap-2 font-semibold">
          <Icon name="info" className="text-[18px]" /> How {name} work
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            Earn <strong>1 point for every ₹{rules.rupeesPerPoint}</strong> you pay (₹100 + 18% GST). Delivery charges
            don&apos;t count.
          </li>
          <li>Points are added when your order is <strong>delivered</strong>.</li>
          <li>
            <strong>1 point = ₹{rules.pointValue}</strong> off your next order.
          </li>
          <li>
            You need <strong>at least {rules.minRedeem} points</strong> to use them, and they can be used only in{" "}
            <strong>multiples of {rules.redeemStep}</strong> (10, 20, 30…).
          </li>
          <li>If an order is cancelled, any points used on it come back to your wallet.</li>
        </ul>
      </div>

      <h3 className="mt-8 font-display text-base font-bold text-neutral-900">History</h3>
      {!loading && history.length === 0 && (
        <div className="mt-3 rounded-2xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
          No points yet. Place an order and your points appear here once it&apos;s delivered.
          <div className="mt-3">
            <Link to="/shop" className="font-semibold text-brand-600 hover:underline">
              Start shopping →
            </Link>
          </div>
        </div>
      )}
      {history.length > 0 && (
        <ul className="mt-3 divide-y divide-neutral-100 rounded-2xl border border-neutral-200/70 bg-white">
          {history.map((h) => {
            const label = TYPE_LABEL[h.type] || TYPE_LABEL.adjusted;
            return (
              <li key={h.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <div className="min-w-0">
                  <p className={`font-semibold ${label.tone}`}>{label.text}</p>
                  <p className="truncate text-xs text-neutral-500">
                    {h.order_number ? `Order ${h.order_number} · ` : ""}
                    {new Date(h.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <span className={`shrink-0 font-display text-base font-bold ${h.points > 0 ? "text-emerald-600" : "text-neutral-900"}`}>
                  {h.points > 0 ? "+" : ""}
                  {h.points}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
