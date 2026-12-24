import { FormEvent, useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, Search } from "lucide-react";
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
import { normalizePhoneNumberInput } from "@/lib/phone";
import {
  createStudent,
  createCoachStudent,
  fetchAllStudents,
  fetchCoachStudents,
  getStoredUser,
  type CreateStudentPayload,
  type UpdateStudentPayload,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { useNavigate } from "react-router-dom";

interface StudentFormState {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  age: string;
  phoneNumber: string;
  address: string;
  parentName: string;
  parentContact: string;
  chessComUsername: string;
}

const emptyStudentForm: StudentFormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  age: "",
  phoneNumber: "",
  address: "",
  parentName: "",
  parentContact: "",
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

export default function StudentsPage() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const isCoach = user?.role === "COACH";
  const [students, setStudents] = useState<UserProfileResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<StudentFormState>(emptyStudentForm);

  useEffect(() => {
    let active = true;

    const loadStudents = isCoach ? fetchCoachStudents : fetchAllStudents;

    loadStudents()
      .then((response) => {
        if (!active) {
          return;
        }

        setStudents(response);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load students right now.";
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
  }, [isCoach]);

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return students;
    }

    return students.filter((student) =>
      [
        `${student.firstName} ${student.lastName}`,
        student.email,
        student.phoneNumber ?? "",
        student.alternatePhoneNumber ?? "",
        student.parentName ?? "",
        student.parentContact ?? "",
        student.batchName ?? "",
        student.chessComProfile?.username ?? "",
        student.chessComProfile?.name ?? "",
        student.chessComProfile?.league ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [searchTerm, students]);

  function openCreateDialog() {
    setForm(emptyStudentForm);
    setDialogOpen(true);
  }

  async function handleSaveStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const basePayload: UpdateStudentPayload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        age: Number(form.age),
        phoneNumber: form.phoneNumber.trim(),
        address: form.address.trim(),
        parentName: form.parentName.trim(),
        parentContact: form.parentContact.trim(),
        chessComUsername: form.chessComUsername.trim(),
      };

      const savedStudent = isCoach
        ? await createCoachStudent({
            ...basePayload,
            password: form.password,
          } satisfies CreateStudentPayload)
        : await createStudent({
            ...basePayload,
            password: form.password,
          } satisfies CreateStudentPayload);

      setStudents((current) => {
        const filtered = current.filter(
          (student) => student.id !== savedStudent.id,
        );
        return [...filtered, savedStudent].sort((left, right) =>
          `${left.firstName} ${left.lastName}`.localeCompare(
            `${right.firstName} ${right.lastName}`,
          ),
        );
      });

      setDialogOpen(false);
      setForm(emptyStudentForm);
      toast.success("Student created successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to save student right now.";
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
            <h1 className="text-2xl font-semibold">Students</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {students.length} total students enrolled
            </p>
          </div>

          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setForm(emptyStudentForm);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <Plus className="mr-2 h-4 w-4" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
                <DialogDescription>
                  Batch assignment is handled from the batches page, so student
                  profiles are created independently here.
                </DialogDescription>
              </DialogHeader>

              <form
                className="space-y-4"
                onSubmit={handleSaveStudent}
                autoComplete="off"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="student-first-name">First Name</Label>
                    <Input
                      id="student-first-name"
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
                    <Label htmlFor="student-last-name">Last Name</Label>
                    <Input
                      id="student-last-name"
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
                    <Label htmlFor="student-email">Email</Label>
                    <Input
                      id="student-email"
                      type="email"
                      className="mt-1.5"
                      name="create-student-email"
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
                    <Label htmlFor="student-password">Password</Label>
                    <Input
                      id="student-password"
                      type="password"
                      className="mt-1.5"
                      name="create-student-password"
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          password: event.target.value,
                        }))
                      }
                      minLength={6}
                      required
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-age">Age</Label>
                    <Input
                      id="student-age"
                      type="number"
                      min={4}
                      className="mt-1.5"
                      autoComplete="off"
                      value={form.age}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          age: event.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-phone">
                      Mobile Number(WhatsApp No)
                    </Label>
                    <Input
                      id="student-phone"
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
                    <Label htmlFor="student-chess-com">
                      Chess.com Username
                    </Label>
                    <Input
                      id="student-chess-com"
                      className="mt-1.5"
                      name="create-student-chesscom"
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
                      placeholder="for example, hikaru"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      The username is checked on Chess.com before the student is
                      saved.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="student-address">Address</Label>
                    <Input
                      id="student-address"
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

                  <div>
                    <Label htmlFor="student-parent-name">
                      Parent / Guardian Name
                    </Label>
                    <Input
                      id="student-parent-name"
                      className="mt-1.5"
                      autoComplete="off"
                      value={form.parentName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          parentName: event.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-parent-contact">
                      Parent Contact
                    </Label>
                    <Input
                      id="student-parent-contact"
                      type="tel"
                      className="mt-1.5"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      autoComplete="off"
                      value={form.parentContact}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          parentContact: normalizePhoneNumberInput(
                            event.target.value,
                          ),
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Creating Student..." : "Create Student"}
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
                placeholder="Search students..."
                className="border-0 bg-secondary pl-9"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          <CardContent className="p-0">
            {filteredStudents.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Chess.com Profile</TableHead>
                    <TableHead>WhatsApp Number</TableHead>
                    <TableHead>Parent Contact</TableHead>
                    <TableHead>Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow
                      key={student.id}
                      className="cursor-pointer"
                      onClick={() => navigate(`/students/${student.id}`)}
                    >
                      <TableCell className="font-medium">
                        <div>
                          <p>
                            {`${student.firstName} ${student.lastName}`.trim()}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {student.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{student.age ?? "NA"}</TableCell>
                      <TableCell>
                        {student.batchName ?? "Not assigned"}
                      </TableCell>
                      <TableCell>
                        {student.chessComProfile ? (
                          <div className="flex min-w-56 items-center gap-3">
                            {student.chessComProfile.avatar ? (
                              <img
                                src={student.chessComProfile.avatar}
                                alt=""
                                className="h-9 w-9 rounded-md object-cover"
                              />
                            ) : null}
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">
                                  {student.chessComProfile.title
                                    ? `${student.chessComProfile.title} ${student.chessComProfile.username}`
                                    : student.chessComProfile.username}
                                </p>
                                {student.chessComProfile.url ? (
                                  <a
                                    href={student.chessComProfile.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-muted-foreground hover:text-primary"
                                    aria-label={`Open ${student.chessComProfile.username} on Chess.com`}
                                    onClick={(event) => event.stopPropagation()}
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                ) : null}
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {student.chessComProfile.league || "No league"}{" "}
                                / {student.chessComProfile.followers ?? 0}{" "}
                                followers
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Last online{" "}
                                {formatChessComDate(
                                  student.chessComProfile.lastOnlineAt,
                                )}
                              </p>
                            </div>
                          </div>
                        ) : (
                          "NA"
                        )}
                      </TableCell>
                      <TableCell>{student.phoneNumber || "NA"}</TableCell>
                      <TableCell>
                        <div>
                          <p>{student.parentName || "NA"}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {student.parentContact || "NA"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {student.address || "NA"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="px-6 py-14 text-center">
                <h3 className="text-lg font-semibold">
                  {loading ? "Loading students..." : "No students to display"}
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                  {loading
                    ? "Fetching student records from the backend."
                    : "No student records matched your current search."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
