import { FormEvent, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  createStudent,
  createCoachStudent,
  deleteStudent,
  deleteCoachStudent,
  fetchAllStudents,
  fetchCoachStudents,
  getStoredUser,
  updateStudent,
  updateCoachStudent,
  type CreateStudentPayload,
  type UpdateStudentPayload,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";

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
};

function mapStudentToForm(student: UserProfileResponse): StudentFormState {
  return {
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    password: "",
    age: student.age != null ? String(student.age) : "",
    phoneNumber: student.phoneNumber ?? "",
    address: student.address ?? "",
    parentName: student.parentName ?? "",
    parentContact: student.parentContact ?? "",
  };
}

export default function StudentsPage() {
  const user = getStoredUser();
  const isCoach = user?.role === "COACH";
  const [students, setStudents] = useState<UserProfileResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingStudentId, setDeletingStudentId] = useState<number | null>(null);
  const [editingStudent, setEditingStudent] = useState<UserProfileResponse | null>(null);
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

        const message = error instanceof Error ? error.message : "Unable to load students right now.";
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
        student.parentName ?? "",
        student.parentContact ?? "",
        student.batchName ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [searchTerm, students]);

  function openCreateDialog() {
    setEditingStudent(null);
    setForm(emptyStudentForm);
    setDialogOpen(true);
  }

  function openEditDialog(student: UserProfileResponse) {
    setEditingStudent(student);
    setForm(mapStudentToForm(student));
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
      };

      const savedStudent = editingStudent
        ? isCoach
          ? await updateCoachStudent(editingStudent.id, basePayload)
          : await updateStudent(editingStudent.id, basePayload)
        : isCoach
          ? await createCoachStudent({
              ...basePayload,
              password: form.password,
            } satisfies CreateStudentPayload)
          : await createStudent({
              ...basePayload,
              password: form.password,
            } satisfies CreateStudentPayload);

      setStudents((current) => {
        const filtered = current.filter((student) => student.id !== savedStudent.id);
        return [...filtered, savedStudent].sort((left, right) =>
          `${left.firstName} ${left.lastName}`.localeCompare(`${right.firstName} ${right.lastName}`),
        );
      });

      setDialogOpen(false);
      setEditingStudent(null);
      setForm(emptyStudentForm);
      toast.success(editingStudent ? "Student updated successfully." : "Student created successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save student right now.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteStudent(student: UserProfileResponse) {
    setDeletingStudentId(student.id);

    try {
      if (isCoach) {
        await deleteCoachStudent(student.id);
      } else {
        await deleteStudent(student.id);
      }
      setStudents((current) => current.filter((item) => item.id !== student.id));
      toast.success("Student deleted successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete student right now.";
      toast.error(message);
    } finally {
      setDeletingStudentId(null);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Students</h1>
            <p className="mt-1 text-sm text-muted-foreground">{students.length} total students enrolled</p>
          </div>

          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) {
                setEditingStudent(null);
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
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingStudent ? "Edit Student" : "Add New Student"}</DialogTitle>
                <DialogDescription>
                  Batch assignment is handled from the batches page, so student profiles are created independently here.
                </DialogDescription>
              </DialogHeader>

              <form className="space-y-4" onSubmit={handleSaveStudent}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="student-first-name">First Name</Label>
                    <Input
                      id="student-first-name"
                      className="mt-1.5"
                      value={form.firstName}
                      onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-last-name">Last Name</Label>
                    <Input
                      id="student-last-name"
                      className="mt-1.5"
                      value={form.lastName}
                      onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-email">Email</Label>
                    <Input
                      id="student-email"
                      type="email"
                      className="mt-1.5"
                      value={form.email}
                      onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-password">Password</Label>
                    <Input
                      id="student-password"
                      type="password"
                      className="mt-1.5"
                      value={form.password}
                      onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                      minLength={6}
                      required={!editingStudent}
                      placeholder={editingStudent ? "Leave unchanged" : "Minimum 6 characters"}
                      disabled={Boolean(editingStudent)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-age">Age</Label>
                    <Input
                      id="student-age"
                      type="number"
                      min={4}
                      className="mt-1.5"
                      value={form.age}
                      onChange={(event) => setForm((current) => ({ ...current, age: event.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-phone">Phone Number</Label>
                    <Input
                      id="student-phone"
                      className="mt-1.5"
                      value={form.phoneNumber}
                      onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label htmlFor="student-address">Address</Label>
                    <Input
                      id="student-address"
                      className="mt-1.5"
                      value={form.address}
                      onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-parent-name">Parent / Guardian Name</Label>
                    <Input
                      id="student-parent-name"
                      className="mt-1.5"
                      value={form.parentName}
                      onChange={(event) => setForm((current) => ({ ...current, parentName: event.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="student-parent-contact">Parent Contact</Label>
                    <Input
                      id="student-parent-contact"
                      className="mt-1.5"
                      value={form.parentContact}
                      onChange={(event) => setForm((current) => ({ ...current, parentContact: event.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={submitting}>
                    {submitting
                      ? editingStudent
                        ? "Saving Changes..."
                        : "Creating Student..."
                      : editingStudent
                        ? "Save Changes"
                        : "Create Student"}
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
                    <TableHead>Phone</TableHead>
                    <TableHead>Parent Contact</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">
                        <div>
                          <p>{`${student.firstName} ${student.lastName}`.trim()}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>{student.age ?? "NA"}</TableCell>
                      <TableCell>{student.batchName ?? "Not assigned"}</TableCell>
                      <TableCell>{student.phoneNumber || "NA"}</TableCell>
                      <TableCell>
                        <div>
                          <p>{student.parentName || "NA"}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{student.parentContact || "NA"}</p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{student.address || "NA"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="border-0 bg-success/10 text-success">
                          {student.status || "ACTIVE"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEditDialog(student)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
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
                                <AlertDialogAction onClick={() => handleDeleteStudent(student)}>
                                  {deletingStudentId === student.id ? "Deleting..." : "Delete Student"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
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
