import { useEffect, useState } from "react";
import { api } from "../../services/api.js";
import TextField from "../../components/ui/TextField.jsx";
import Button from "../../components/ui/Button.jsx";
import Icon from "../../components/ui/Icon.jsx";

/** Two-step login (authenticator app) for the signed-in admin. */
export default function AdminSecurity() {
  const [enabled, setEnabled] = useState(null);
  const [setup, setSetup] = useState(null); // { qr, secret }
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.get("/auth/2fa").then((r) => setEnabled(r.data.enabled)).catch((e) => setError(e.message));
  }, []);

  async function run(fn) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const startSetup = () => run(async () => setSetup((await api.post("/auth/2fa/setup")).data));
  const confirm = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post("/auth/2fa/enable", { code: code.replace(/\s/g, "") });
      setEnabled(true);
      setSetup(null);
      setCode("");
      setNotice("Two-step login is on. From now on you'll need your phone to log in.");
    });
  };
  const turnOff = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post("/auth/2fa/disable", { password, code: code.replace(/\s/g, "") });
      setEnabled(false);
      setPassword("");
      setCode("");
      setNotice("Two-step login is off.");
    });
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl font-bold text-neutral-900">Security</h2>
      <p className="mt-1 text-sm text-neutral-500">Protect this admin account even if the password leaks.</p>

      {error && (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <Icon name="circleExclamation" className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}
      {notice && (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <Icon name="check" className="mt-0.5 shrink-0" />
          {notice}
        </div>
      )}

      <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-neutral-900">Two-step login</p>
            <p className="mt-0.5 text-sm text-neutral-500">Password + a 6-digit code from Google Authenticator or Microsoft Authenticator.</p>
          </div>
          {enabled !== null && (
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${enabled ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              {enabled ? "On" : "Off — recommended to turn on"}
            </span>
          )}
        </div>

        {enabled === false && !setup && (
          <Button type="button" variant="primary" className="mt-5" onClick={startSetup} disabled={busy}>
            Turn on two-step login
          </Button>
        )}

        {enabled === false && setup && (
          <form onSubmit={confirm} className="mt-5 space-y-4">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-neutral-700">
              <li>Install Google Authenticator or Microsoft Authenticator on your phone.</li>
              <li>Tap &ldquo;+&rdquo; and scan this QR code.</li>
              <li>Type the 6-digit code it shows.</li>
            </ol>
            <img src={setup.qr} alt="QR code to link your authenticator app" width="220" height="220" className="rounded-xl border border-neutral-200" />
            <p className="text-xs text-neutral-500">
              Can&apos;t scan? Enter this key manually: <code className="break-all rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-neutral-800">{setup.secret}</code>
            </p>
            <TextField id="totp-code" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="submit" variant="primary" disabled={busy}>
              Confirm &amp; turn on
            </Button>
          </form>
        )}

        {enabled && (
          <form onSubmit={turnOff} className="mt-5 space-y-4 border-t border-neutral-100 pt-5">
            <p className="text-sm text-neutral-600">To turn it off (e.g. new phone), confirm with your password and a current code.</p>
            <TextField id="off-password" label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <TextField id="off-code" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="submit" variant="secondary" disabled={busy}>
              Turn off two-step login
            </Button>
          </form>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 text-sm text-neutral-600">
        <p className="font-semibold text-neutral-900">Good habits</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Use a long, unique password for this account — not one you use anywhere else.</li>
          <li>Admin sessions end after 12 hours. Log out on shared computers.</li>
          <li>Changing your password logs out every other device.</li>
        </ul>
      </section>
    </div>
  );
}
