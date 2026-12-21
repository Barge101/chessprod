import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/sonner";
import { signup } from "@/lib/auth";
import { normalizePhoneNumberInput } from "@/lib/phone";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    alternatePhoneNumber: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);

    try {
      const response = await signup({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        alternatePhoneNumber: form.alternatePhoneNumber.trim(),
      });

      toast.success(response.message || "Registration successful");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create your account right now.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#eef6ff_40%,#f8fafc_100%)] px-5 py-10 sm:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.12)] lg:grid-cols-[0.95fr_1.05fr]">
        <section className="flex flex-col justify-between bg-slate-950 px-8 py-10 text-white sm:px-10">
          <div className="flex items-center gap-3">
            <img
              src="/gambit-chess-icon.png"
              alt="Gambit Chess Academy logo"
              className="h-11 w-11 rounded-2xl object-contain"
            />
            <div>
              <p className="text-lg font-semibold tracking-tight">Gambit Chess Academy</p>
              <p className="text-sm text-slate-300">Student Registration</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <p className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-300">
                Quick signup
              </p>
              <h1 className="text-4xl font-semibold leading-tight">
                Join the academy platform in under a minute.
              </h1>
              <p className="text-base leading-7 text-slate-300">
                The current backend signup flow creates a <span className="font-medium text-white">student</span> account automatically.
              </p>
            </div>

            <div className="space-y-3">
              {[
                "JWT token is saved after successful registration.",
                "You are redirected to the dashboard when the session is valid.",
                "Returning users can log in from the main page.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-300" />
                  <p className="text-sm text-slate-200">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-slate-400">Already registered? Head back to login and continue.</p>
        </section>

        <section className="flex items-center justify-center px-5 py-8 sm:px-8">
          <Card className="w-full max-w-xl border-0 shadow-none">
            <CardHeader className="px-0">
              <CardTitle className="text-3xl tracking-tight text-slate-950">Create your account</CardTitle>
              <CardDescription className="text-base text-slate-600">
                Fill in the details below to register a new student user.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-0">
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First name</Label>
                    <div className="relative">
                      <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="firstName"
                        placeholder="Aarav"
                        className="h-11 pl-9"
                        value={form.firstName}
                        onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last name</Label>
                    <div className="relative">
                      <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="lastName"
                        placeholder="Sharma"
                        className="h-11 pl-9"
                        value={form.lastName}
                        onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registerEmail">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="registerEmail"
                      type="email"
                      placeholder="student@academy.com"
                      autoComplete="email"
                      className="h-11 pl-9"
                      value={form.email}
                      onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Minimum 6 characters"
                      autoComplete="new-password"
                      className="h-11"
                      minLength={6}
                      value={form.password}
                      onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">WhatsApp Number</Label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id="phoneNumber"
                        type="tel"
                        placeholder="9876543210"
                        className="h-11 pl-9"
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        value={form.phoneNumber}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            phoneNumber: normalizePhoneNumberInput(event.target.value),
                          }))
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="alternatePhoneNumber">Alternate Mobile Number</Label>
                    <Input
                      id="alternatePhoneNumber"
                      type="tel"
                      placeholder="Optional"
                      className="h-11"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      value={form.alternatePhoneNumber}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          alternatePhoneNumber: normalizePhoneNumberInput(event.target.value),
                        }))
                      }
                    />
                  </div>
                </div>

                <Button className="h-11 w-full" type="submit" disabled={submitting}>
                  {submitting ? "Creating account..." : "Register and continue"}
                </Button>
              </form>

              <p className="mt-6 text-sm text-slate-600">
                Already have an account?{" "}
                <Link to="/" className="font-medium text-primary hover:underline">
                  Back to login
                </Link>
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
