import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Crown, KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/sonner";
import { getApiBaseUrl, login } from "@/lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || "/dashboard";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);

    try {
      const response = await login({
        email: email.trim(),
        password,
      });

      toast.success(response.message || "Login successful");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to login right now.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.28),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_28%),linear-gradient(135deg,_#020617_0%,_#111827_45%,_#0f172a_100%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/15" />

      <div className="relative grid min-h-screen lg:grid-cols-[1.15fr_0.85fr]">
        <section className="hidden px-8 py-12 lg:flex lg:flex-col lg:justify-between xl:px-14">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
              <Crown className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">ChessProd Admin Hub</p>
              <p className="text-sm text-slate-300">Operations, students, coaches, and payments in one place.</p>
            </div>
          </div>

          <div className="max-w-xl space-y-8">
            <div className="space-y-4">
              <p className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-300">
                Welcome back
              </p>
              <h1 className="text-5xl font-semibold leading-tight tracking-tight">
                Run your academy with a calm, reliable dashboard.
              </h1>
              <p className="max-w-lg text-lg leading-8 text-slate-300">
                Sign in to manage batches, monitor attendance, and keep your coaching operations moving.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Secure auth", value: "JWT session" },
                { label: "Student onboarding", value: "Fast register" },
                { label: "Backend target", value: getApiBaseUrl() },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <p className="mt-2 text-base font-medium text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-slate-400">New here? Create a student account from the registration page.</p>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-8">
          <Card className="w-full max-w-md border-white/10 bg-white/95 text-slate-950 shadow-2xl shadow-slate-950/30">
            <CardHeader className="space-y-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                <Crown className="h-5 w-5" />
              </div>
              <CardTitle className="text-2xl">Login</CardTitle>
              <CardDescription>
                Use your academy account to enter the dashboard.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@academy.com"
                      autoComplete="email"
                      className="h-11 pl-9"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="h-11 pl-9"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <Button className="h-11 w-full" type="submit" disabled={submitting}>
                  {submitting ? "Signing in..." : "Login to dashboard"}
                </Button>
              </form>

              <div className="mt-6 rounded-2xl bg-slate-100 p-4 text-sm text-slate-600">
                <p className="font-medium text-slate-800">Need an account?</p>
                <p className="mt-1">Students can register directly, then they’ll be signed in automatically.</p>
                <Button asChild variant="link" className="mt-1 h-auto px-0 text-primary">
                  <Link to="/register">Create a new account</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
