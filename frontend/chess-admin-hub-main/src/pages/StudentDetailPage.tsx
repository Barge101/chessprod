import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  deleteCoachStudent,
  deleteStudent,
  fetchAllBatches,
  fetchCoachStudent,
  fetchCoachStudentChessComStats,
  fetchCoachBatches,
  fetchStudent,
  fetchStudentChessComStats,
  getStoredUser,
  updateCoachStudent,
  updateStudent,
  type ChessComCategoryStats,
  type ChessComStatsResponse,
  type BatchResponse,
  type UpdateStudentPayload,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { normalizePhoneNumberInput } from "@/lib/phone";

interface StudentFormState {
  firstName: string;
  lastName: string;
  email: string;
  age: string;
  phoneNumber: string;
  alternatePhoneNumber: string;
  address: string;
  parentName: string;
  parentContact: string;
  chessComUsername: string;
}

const emptyForm: StudentFormState = {
  firstName: "",
  lastName: "",
  email: "",
  age: "",
  phoneNumber: "",
  alternatePhoneNumber: "",
  address: "",
  parentName: "",
  parentContact: "",
  chessComUsername: "",
};

function formatDate(value: number | null | undefined) {
  if (!value) {
    return "NA";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value * 1000));
}

function countryCode(countryUrl: string | null | undefined) {
  if (!countryUrl) {
    return "NA";
  }

  return countryUrl.split("/").filter(Boolean).pop() || countryUrl;
}

function valueOrNA(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? "NA" : value;
}

function mapStudentToForm(student: UserProfileResponse): StudentFormState {
  return {
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    age: student.age != null ? String(student.age) : "",
    phoneNumber: student.phoneNumber ?? "",
    alternatePhoneNumber: student.alternatePhoneNumber ?? "",
    address: student.address ?? "",
    parentName: student.parentName ?? "",
    parentContact: student.parentContact ?? "",
    chessComUsername: student.chessComProfile?.username ?? "",
  };
}

function ProgressCard({ category }: { category: ChessComCategoryStats }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">{category.label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <DetailLine label="Rating" value={category.rating ?? "NA"} />
        <DetailLine label="Games" value={category.games ?? 0} />
        <DetailLine label="Wins" value={category.wins ?? 0} />
        <DetailLine label="Losses" value={category.losses ?? 0} />
        <DetailLine label="Draws" value={category.draws ?? 0} />
        <DetailLine label="Best Rating" value={category.bestRating ?? "NA"} />
      </CardContent>
    </Card>
  );
}

function DetailLine({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

export default function StudentDetailPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const user = getStoredUser();
  const isCoach = user?.role === "COACH";
  const numericStudentId = Number(studentId);

  const [student, setStudent] = useState<UserProfileResponse | null>(null);
  const [stats, setStats] = useState<ChessComStatsResponse | null>(null);
  const [studentBatch, setStudentBatch] = useState<BatchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<StudentFormState>(emptyForm);

  useEffect(() => {
    if (!numericStudentId) {
      navigate("/students", { replace: true });
      return;
    }

    let active = true;
    const loadStudent = isCoach ? fetchCoachStudent : fetchStudent;
    const loadBatches = isCoach ? fetchCoachBatches : fetchAllBatches;

    setLoading(true);
    Promise.all([loadStudent(numericStudentId), loadBatches()])
      .then(([response, batches]) => {
        if (!active) {
          return;
        }
        setStudent(response);
        setStudentBatch(batches.find((batch) => batch.id === response.batchId) ?? null);
        setForm(mapStudentToForm(response));
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        const message = error instanceof Error ? error.message : "Unable to load student right now.";
        toast.error(message);
        navigate("/students", { replace: true });
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isCoach, navigate, numericStudentId]);

  useEffect(() => {
    if (!numericStudentId) {
      return;
    }

    let active = true;
    const loadStats = isCoach ? fetchCoachStudentChessComStats : fetchStudentChessComStats;

    setStatsLoading(true);
    loadStats(numericStudentId)
      .then((response) => {
        if (active) {
          setStats(response);
        }
      })
      .catch((error) => {
        if (active) {
          const message = error instanceof Error ? error.message : "Unable to load Chess.com progress right now.";
          toast.error(message);
          setStats(null);
        }
      })
      .finally(() => {
        if (active) {
          setStatsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isCoach, numericStudentId]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!student) {
      return;
    }

    setSubmitting(true);
    const payload: UpdateStudentPayload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      age: Number(form.age),
      phoneNumber: form.phoneNumber.trim(),
      alternatePhoneNumber: form.alternatePhoneNumber.trim(),
      address: form.address.trim(),
      parentName: form.parentName.trim(),
      parentContact: form.parentContact.trim(),
      chessComUsername: form.chessComUsername.trim(),
    };

    try {
      const savedStudent = isCoach
        ? await updateCoachStudent(student.id, payload)
        : await updateStudent(student.id, payload);
      setStudent(savedStudent);
      setForm(mapStudentToForm(savedStudent));
      setDialogOpen(false);
      toast.success("Student updated successfully.");

      const loadStats = isCoach ? fetchCoachStudentChessComStats : fetchStudentChessComStats;
      setStats(await loadStats(savedStudent.id));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update student right now.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!student) {
      return;
    }

    setDeleting(true);
    try {
      if (isCoach) {
        await deleteCoachStudent(student.id);
      } else {
        await deleteStudent(student.id);
      }
      toast.success("Student deleted successfully.");
      navigate("/students", { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete student right now.";
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading || !student) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-muted-foreground">Loading student details...</div>
      </DashboardLayout>
    );
  }

  const fullName = `${student.firstName} ${student.lastName}`.trim();
  const chessProfile = student.chessComProfile;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Button variant="ghost" className="mb-3 px-0" onClick={() => navigate("/students")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Students
            </Button>
            <h1 className="text-2xl font-semibold">{fullName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{student.email}</p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete student?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove the student if there are no payment records linked to them.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    {deleting ? "Deleting..." : "Delete Student"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Student Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <DetailLine label="Age" value={student.age ?? "NA"} />
              <DetailLine label="WhatsApp Number" value={valueOrNA(student.phoneNumber)} />
              <DetailLine label="Alternate Mobile Number" value={valueOrNA(student.alternatePhoneNumber)} />
              <DetailLine label="Batch" value={valueOrNA(student.batchName)} />
              <DetailLine label="Coach" value={valueOrNA(student.coachName ?? studentBatch?.coachName)} />
              <DetailLine label="Parent" value={valueOrNA(student.parentName)} />
              <DetailLine label="Parent Contact" value={valueOrNA(student.parentContact)} />
              <DetailLine label="Address" value={valueOrNA(student.address)} />
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="secondary" className="border-0 bg-success/10 text-success">
                  {student.status || "ACTIVE"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Chess.com Profile</CardTitle>
            </CardHeader>
            <CardContent>
              {chessProfile ? (
                <div className="grid gap-5 md:grid-cols-[auto_1fr]">
                  {chessProfile.avatar ? (
                    <img src={chessProfile.avatar} alt="" className="h-24 w-24 rounded-md object-cover" />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-md bg-secondary text-lg font-semibold">
                      {chessProfile.username.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold">
                          {chessProfile.title ? `${chessProfile.title} ${chessProfile.username}` : chessProfile.username}
                        </h2>
                        {chessProfile.url ? (
                          <a
                            href={chessProfile.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-muted-foreground hover:text-primary"
                            aria-label={`Open ${chessProfile.username} on Chess.com`}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground">{valueOrNA(chessProfile.name)}</p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <DetailLine label="Account" value={valueOrNA(chessProfile.status)} />
                      <DetailLine label="League" value={valueOrNA(chessProfile.league)} />
                      <DetailLine label="Country" value={countryCode(chessProfile.country)} />
                      <DetailLine label="Location" value={valueOrNA(chessProfile.location)} />
                      <DetailLine label="Followers" value={chessProfile.followers ?? 0} />
                      <DetailLine label="Joined" value={formatDate(chessProfile.joinedAt)} />
                      <DetailLine label="Last Online" value={formatDate(chessProfile.lastOnlineAt)} />
                      <DetailLine label="Streamer" value={chessProfile.streamer ? "Yes" : "No"} />
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No Chess.com profile is linked yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-xl font-semibold">Chess.com Progress</h2>
          <p className="mt-1 text-sm text-muted-foreground">Wins, losses, draws, games, and ratings by time control.</p>
        </div>

        {statsLoading ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Loading Chess.com progress...
            </CardContent>
          </Card>
        ) : stats?.categories?.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {stats.categories.map((category) => (
              <ProgressCard key={category.key} category={category} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Chess.com progress is not available for this student right now.
            </CardContent>
          </Card>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Student</DialogTitle>
              <DialogDescription>Update student details and linked Chess.com username.</DialogDescription>
            </DialogHeader>

            <form className="space-y-4" onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="detail-first-name">First Name</Label>
                  <Input
                    id="detail-first-name"
                    className="mt-1.5"
                    value={form.firstName}
                    onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="detail-last-name">Last Name</Label>
                  <Input
                    id="detail-last-name"
                    className="mt-1.5"
                    value={form.lastName}
                    onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="detail-email">Email</Label>
                  <Input
                    id="detail-email"
                    type="email"
                    className="mt-1.5"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="detail-age">Age</Label>
                  <Input
                    id="detail-age"
                    type="number"
                    min={4}
                    className="mt-1.5"
                    value={form.age}
                    onChange={(event) => setForm((current) => ({ ...current, age: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="detail-phone">WhatsApp Number</Label>
                  <Input
                    id="detail-phone"
                    type="tel"
                    className="mt-1.5"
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
                <div>
                  <Label htmlFor="detail-alternate-phone">Alternate Mobile Number</Label>
                  <Input
                    id="detail-alternate-phone"
                    type="tel"
                    className="mt-1.5"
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
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <Label htmlFor="detail-chess-com">Chess.com Username</Label>
                  <Input
                    id="detail-chess-com"
                    className="mt-1.5"
                    value={form.chessComUsername}
                    onChange={(event) => setForm((current) => ({ ...current, chessComUsername: event.target.value }))}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="detail-address">Address</Label>
                  <Input
                    id="detail-address"
                    className="mt-1.5"
                    value={form.address}
                    onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="detail-parent-name">Parent / Guardian Name</Label>
                  <Input
                    id="detail-parent-name"
                    className="mt-1.5"
                    value={form.parentName}
                    onChange={(event) => setForm((current) => ({ ...current, parentName: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="detail-parent-contact">Parent Contact</Label>
                  <Input
                    id="detail-parent-contact"
                    type="tel"
                    className="mt-1.5"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={form.parentContact}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        parentContact: normalizePhoneNumberInput(event.target.value),
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving Changes..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
