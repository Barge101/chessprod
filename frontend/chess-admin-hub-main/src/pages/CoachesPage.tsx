import { FormEvent, useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createCoach,
  fetchAllBatches,
  fetchAllCoaches,
  type BatchResponse,
  type CreateCoachPayload,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { normalizePhoneNumberInput } from "@/lib/phone";

interface CoachFormState {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  alternatePhoneNumber: string;
  address: string;
  chessComUsername: string;
}

const emptyForm: CoachFormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phoneNumber: "",
  alternatePhoneNumber: "",
  address: "",
  chessComUsername: "",
};

function formatChessComDate(value: number | null | undefined) {
  if (!value) {
    return "NA";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value * 1000));
}

export default function CoachesPage() {
  const navigate = useNavigate();
  const [coaches, setCoaches] = useState<UserProfileResponse[]>([]);
  const [batches, setBatches] = useState<BatchResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<CoachFormState>(emptyForm);

  useEffect(() => {
    let active = true;

    Promise.all([fetchAllCoaches(), fetchAllBatches()])
      .then(([coachResponse, batchResponse]) => {
        if (!active) {
          return;
        }

        setCoaches(coachResponse);
        setBatches(batchResponse);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load coaches right now.";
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

  const batchCountByCoach = useMemo(() => {
    const counts = new Map<number, number>();

    for (const batch of batches) {
      counts.set(batch.coachId, (counts.get(batch.coachId) ?? 0) + 1);
    }

    return counts;
  }, [batches]);

  const filteredCoaches = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return coaches;
    }

    return coaches.filter((coach) =>
      [
        `${coach.firstName} ${coach.lastName}`,
        coach.email,
        coach.phoneNumber ?? "",
        coach.alternatePhoneNumber ?? "",
        coach.address ?? "",
        coach.chessComProfile?.username ?? "",
        coach.chessComProfile?.name ?? "",
        coach.chessComProfile?.league ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [coaches, searchTerm]);

  function openCreateDialog() {
    setForm(emptyForm);
    setDialogOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const payload: CreateCoachPayload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        phoneNumber: form.phoneNumber.trim(),
        alternatePhoneNumber: form.alternatePhoneNumber.trim(),
        address: form.address.trim(),
        chessComUsername: form.chessComUsername.trim(),
      };

      const createdCoach = await createCoach(payload);

      setCoaches((current) =>
        [
          ...current.filter((coach) => coach.id !== createdCoach.id),
          createdCoach,
        ].sort((left, right) =>
          `${left.firstName} ${left.lastName}`.localeCompare(
            `${right.firstName} ${right.lastName}`,
          ),
        ),
      );
      setForm(emptyForm);
      setDialogOpen(false);
      toast.success("Coach created successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create coach right now.";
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
            <p className="mt-1 text-sm text-muted-foreground">
              {coaches.length} total coaches onboarded
            </p>
          </div>

          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setForm(emptyForm);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <Plus className="mr-2 h-4 w-4" />
                Add Coach
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Coach</DialogTitle>
                <DialogDescription>
                  Create the coach profile, capture contact details, and link
                  the Chess.com account up front.
                </DialogDescription>
              </DialogHeader>

              <form
                className="space-y-4"
                onSubmit={handleSubmit}
                autoComplete="off"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="coach-first-name">First Name</Label>
                    <Input
                      id="coach-first-name"
                      className="mt-1.5"
                      autoComplete="off"
                      value={form.firstName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          firstName: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="coach-last-name">Last Name</Label>
                    <Input
                      id="coach-last-name"
                      className="mt-1.5"
                      autoComplete="off"
                      value={form.lastName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          lastName: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="coach-email">Email</Label>
                    <Input
                      id="coach-email"
                      type="email"
                      className="mt-1.5"
                      name="create-coach-email"
                      autoComplete="off"
                      inputMode="email"
                      value={form.email}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="coach-password">Password</Label>
                    <Input
                      id="coach-password"
                      type="password"
                      className="mt-1.5"
                      name="create-coach-password"
                      autoComplete="new-password"
                      minLength={6}
                      value={form.password}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          password: event.target.value,
                        }))
                      }
                      required
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  <div>
                    <Label htmlFor="coach-phone">
                      Mobile Number (WhatsApp Number)
                    </Label>
                    <Input
                      id="coach-phone"
                      type="tel"
                      className="mt-1.5"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      autoComplete="off"
                      value={form.phoneNumber}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          phoneNumber: normalizePhoneNumberInput(
                            event.target.value,
                          ),
                        }))
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="coach-alternate-phone">
                      Alternate Mobile Number
                    </Label>
                    <Input
                      id="coach-alternate-phone"
                      type="tel"
                      className="mt-1.5"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      autoComplete="off"
                      value={form.alternatePhoneNumber}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          alternatePhoneNumber: normalizePhoneNumberInput(
                            event.target.value,
                          ),
                        }))
                      }
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <Label htmlFor="coach-chess-com">Chess.com Username</Label>
                    <Input
                      id="coach-chess-com"
                      className="mt-1.5"
                      name="create-coach-chesscom"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={form.chessComUsername}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          chessComUsername: event.target.value,
                        }))
                      }
                      placeholder="for example, gothamchess"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="coach-address">Address</Label>
                    <Input
                      id="coach-address"
                      className="mt-1.5"
                      autoComplete="off"
                      value={form.address}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          address: event.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Creating Coach..." : "Create Coach"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="card-shadow">
          <div className="border-b p-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search coaches..."
                className="border-0 bg-secondary pl-9"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          <CardContent className="p-0">
            {filteredCoaches.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Batches</TableHead>
                    <TableHead>Chess.com</TableHead>
                    <TableHead>WhatsApp Number</TableHead>
                    <TableHead>Alternate Mobile Number</TableHead>
                    <TableHead>Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCoaches.map((coach) => (
                    <TableRow
                      key={coach.id}
                      className="cursor-pointer"
                      onClick={() =>
                        navigate(`/coaches/${coach.id}/batches`, {
                          state: {
                            coachName:
                              `${coach.firstName} ${coach.lastName}`.trim(),
                          },
                        })
                      }
                    >
                      <TableCell className="font-medium">
                        <div>
                          <p>{`${coach.firstName} ${coach.lastName}`.trim()}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {coach.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {batchCountByCoach.get(coach.id) ?? 0}
                      </TableCell>
                      <TableCell>
                        {coach.chessComProfile ? (
                          <div className="flex min-w-56 items-center gap-3">
                            {coach.chessComProfile.avatar ? (
                              <img
                                src={coach.chessComProfile.avatar}
                                alt=""
                                className="h-9 w-9 rounded-md object-cover"
                              />
                            ) : null}
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">
                                  {coach.chessComProfile.title
                                    ? `${coach.chessComProfile.title} ${coach.chessComProfile.username}`
                                    : coach.chessComProfile.username}
                                </p>
                                {coach.chessComProfile.url ? (
                                  <a
                                    href={coach.chessComProfile.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-muted-foreground hover:text-primary"
                                    aria-label={`Open ${coach.chessComProfile.username} on Chess.com`}
                                    onClick={(event) => event.stopPropagation()}
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                ) : null}
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {coach.chessComProfile.league || "No league"} /{" "}
                                {coach.chessComProfile.followers ?? 0} followers
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Last online{" "}
                                {formatChessComDate(
                                  coach.chessComProfile.lastOnlineAt,
                                )}
                              </p>
                            </div>
                          </div>
                        ) : (
                          "NA"
                        )}
                      </TableCell>
                      <TableCell>{coach.phoneNumber || "NA"}</TableCell>
                      <TableCell>
                        {coach.alternatePhoneNumber || "NA"}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {coach.address || "NA"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="px-6 py-14 text-center">
                <h3 className="text-lg font-semibold">
                  {loading ? "Loading coaches..." : "No coaches to display"}
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                  {loading
                    ? "Fetching coach records from the backend."
                    : "No coach records matched your current search."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
