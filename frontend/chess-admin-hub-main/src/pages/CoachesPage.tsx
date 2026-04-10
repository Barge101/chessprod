import { FormEvent, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus } from "lucide-react";
import { createCoach, fetchAllCoaches, type UserProfileResponse } from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { useNavigate } from "react-router-dom";

interface CoachCard {
  id?: number;
  name: string;
  email: string;
  phoneNumber?: string | null;
  status?: string | null;
}

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phoneNumber: "",
};

function buildCoachCard(profile: UserProfileResponse): CoachCard {
  return {
    id: profile.id,
    name: `${profile.firstName} ${profile.lastName}`.trim(),
    email: profile.email,
    phoneNumber: profile.phoneNumber,
    status: profile.status,
  };
}

export default function CoachesPage() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [coaches, setCoaches] = useState<CoachCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    let active = true;

    fetchAllCoaches()
      .then((profiles) => {
        if (!active) {
          return;
        }

        setCoaches(profiles.map(buildCoachCard));
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        const message = error instanceof Error ? error.message : "Unable to load coaches right now.";
        toast.error(message);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const createdCoach = await createCoach({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        phoneNumber: form.phoneNumber.trim(),
      });

      setCoaches((current) => [buildCoachCard(createdCoach), ...current]);
      setForm(emptyForm);
      setOpen(false);
      toast.success("Coach created successfully");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create coach right now.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Coaches</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your coaching staff</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Coach</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Coach</DialogTitle>
                <DialogDescription>
                  Create a coach account with login credentials and contact details.
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4 mt-2" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="coach-first-name">First Name</Label>
                    <Input
                      id="coach-first-name"
                      placeholder="Rajesh"
                      className="mt-1.5"
                      value={form.firstName}
                      onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="coach-last-name">Last Name</Label>
                    <Input
                      id="coach-last-name"
                      placeholder="Kumar"
                      className="mt-1.5"
                      value={form.lastName}
                      onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="coach-email">Email</Label>
                  <Input
                    id="coach-email"
                    type="email"
                    placeholder="coach@chess.com"
                    className="mt-1.5"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="coach-password">Password</Label>
                  <Input
                    id="coach-password"
                    type="password"
                    placeholder="Minimum 6 characters"
                    className="mt-1.5"
                    minLength={6}
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="coach-phone">Phone</Label>
                  <Input
                    id="coach-phone"
                    placeholder="+91 XXXXX XXXXX"
                    className="mt-1.5"
                    value={form.phoneNumber}
                    onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
                  />
                </div>
                <Button className="w-full" type="submit" disabled={submitting}>
                  {submitting ? "Creating Coach..." : "Add Coach"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {coaches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coaches.map((c) => (
              <Card
                key={c.id ?? c.email}
                className="card-shadow transition-all hover:-translate-y-0.5 hover:card-shadow-hover"
              >
                <CardContent className="p-6">
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => {
                      if (!c.id) {
                        toast.error("This coach record is missing an id.");
                        return;
                      }

                      navigate(`/coaches/${c.id}/batches`, {
                        state: { coachName: c.name },
                      });
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary font-medium">
                          {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">{c.name}</h3>
                        <p className="text-sm text-muted-foreground">{c.email}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">{c.phoneNumber || "No phone number added"}</p>
                      </div>
                    </div>
                    <div className="mt-4 border-t pt-4">
                      <p className="text-sm">
                        <span className="font-medium">Status:</span>{" "}
                        <span className="text-muted-foreground">{c.status || "ACTIVE"}</span>
                      </p>
                      <p className="mt-2 text-sm text-primary">View this coach&apos;s batches</p>
                    </div>
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : loading ? (
          <Card className="card-shadow">
            <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <h3 className="text-lg font-semibold">Loading coaches...</h3>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Fetching coach records from the backend.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="card-shadow">
            <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <h3 className="text-lg font-semibold">No coaches to display yet</h3>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                No coach records were returned by the backend yet. Use the add coach dialog to create one.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
