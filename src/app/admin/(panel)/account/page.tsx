import { PasswordForm } from "@/components/admin/password-form";
import { TwoStep } from "@/components/admin/two-step";
import { Button } from "@/components/ui/button";
import { otherSessions, requireAdmin } from "@/lib/auth";
import { recentActivity } from "@/lib/security";
import { logOutOthersAction } from "../../actions";

const when = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Colombo",
});

export default async function AccountPage() {
  const admin = await requireAdmin();
  const others = await otherSessions(admin.id, admin.session);
  const activity = await recentActivity();
  return (
    <>
      <h1 className="heading mb-2">Account</h1>
      <p className="mb-6 text-muted">
        Logged in as <strong className="text-ink">{admin.username}</strong>
      </p>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <TwoStep key={String(admin.twoStep)} on={admin.twoStep} />
          <PasswordForm />
          <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-6">
            <h2 className="text-lg font-bold">Other devices</h2>
            <p className="text-sm text-muted">
              {others === 0
                ? "You are not logged in anywhere else."
                : `You are also logged in on ${others} other ${others === 1 ? "device" : "devices"}.`}
            </p>
            <form action={logOutOthersAction}>
              <Button type="submit" variant="secondary">
                Log out other devices
              </Button>
            </form>
          </section>
        </div>
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="mb-1 text-lg font-bold">Recent activity</h2>
          <p className="mb-4 text-sm text-muted">
            If you see something you did not do, change your password.
          </p>
          <ul className="divide-y divide-line text-sm">
            {activity.map((row) => (
              <li key={row.id} className="py-2.5">
                <p className={`wrap-anywhere font-semibold ${/failed|wrong/i.test(row.action) ? "text-red-700" : ""}`}>
                  {row.action}
                </p>
                <p className="wrap-anywhere text-muted">
                  {row.username} · {when.format(new Date(row.at * 1000))} · {row.ip}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
