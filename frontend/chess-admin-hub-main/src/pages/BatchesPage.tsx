import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Plus, Trash2, Users } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  createBatch,
  createCoachBatch,
  deleteBatch,
  deleteCoachBatch,
  fetchAllBatches,
  fetchCoachBatches,
  fetchCoachStudents,
  fetchAllStudents,
  getStoredUser,
  updateBatch,
  updateCoachBatch,
  type BatchResponse,
  type BatchType,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";

interface CoachBatchesLocationState {
  coachName?: string;
}

interface BatchFormState {
  name: string;
  type: BatchType;
  timeSlot: string;
  studentLimit: string;
  monthlyFeeInr: string;
  studentIds: number[];
}

const emptyBatchForm: BatchFormState = {
  name: "",
  type: "ONLINE_GROUP",
  timeSlot: "",
  studentLimit: "",
  monthlyFeeInr: "",
  studentIds: [],
};

const batchTypeOptions: Array<{ value: BatchType; label: string; helper: string }> = [
  { value: "ONLINE_GROUP", label: "Online Group", helper: "Shared online class with multiple students." },
  { value: "ONLINE_PERSONAL", label: "Online Personal", helper: "One-on-one online coaching." },
  { value: "OFFLINE_GROUP", label: "Offline Group", helper: "Shared classroom batch." },
  { value: "OFFLINE_PERSONAL", label: "Offline Personal", helper: "One-on-one offline session." },
];

function formatBatchType(type: BatchType) {
  return type
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeBatch(batch: BatchResponse): BatchResponse {
  return {
    ...batch,
    type: batch.type ?? "ONLINE_GROUP",
    timeSlot: batch.timeSlot ?? "Schedule TBD",
    studentLimit: batch.studentLimit ?? Math.max(1, batch.studentCount ?? batch.students?.length ?? 0),
    monthlyFeeInr: batch.monthlyFeeInr ?? 0,
    studentCount: batch.studentCount ?? batch.students?.length ?? 0,
    students: batch.students ?? [],
  };
}

export default function BatchesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { coachId } = useParams<{ coachId?: string }>();
  const user = getStoredUser() as (ReturnType<typeof getStoredUser> & Partial<UserProfileResponse>) | null;
  const isCoach = user?.role === "COACH";
  const isAdmin = user?.role === "ADMIN";
  const selectedCoachId = coachId ? Number(coachId) : null;
  const selectedCoachName = (location.state as CoachBatchesLocationState | null)?.coachName;

  const [batches, setBatches] = useState<BatchResponse[]>([]);
  const [students, setStudents] = useState<UserProfileResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingBatchId, setEditingBatchId] = useState<number | null>(null);
  const [deletingBatchId, setDeletingBatchId] = useState<number | null>(null);
  const [form, setForm] = useState<BatchFormState>(emptyBatchForm);

  const selectedTypeMeta = batchTypeOptions.find((option) => option.value === form.type) ?? batchTypeOptions[0];
  const isGroupBatch = form.type === "ONLINE_GROUP" || form.type === "OFFLINE_GROUP";
  const canManageBatches = isCoach || (isAdmin && selectedCoachId != null);

  useEffect(() => {
    let active = true;

    const batchesPromise = isCoach ? fetchCoachBatches() : fetchAllBatches();
    const studentsPromise = isCoach ? fetchCoachStudents() : fetchAllStudents();

    Promise.all([batchesPromise, studentsPromise])
      .then(([batchResponse, studentResponse]) => {
        if (!active) {
          return;
        }

        setBatches(batchResponse.map(normalizeBatch));
        setStudents(studentResponse);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        const message = error instanceof Error ? error.message : "Unable to load batch data right now.";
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

  useEffect(() => {
    if (isGroupBatch) {
      return;
    }

    setForm((current) => ({
      ...current,
      studentIds: current.studentIds.slice(0, 1),
      studentLimit: "",
    }));
  }, [isGroupBatch]);

  const visibleBatches = useMemo(() => {
    if (selectedCoachId) {
      return batches.filter((batch) => batch.coachId === selectedCoachId);
    }

    return batches;
  }, [batches, selectedCoachId]);

  const availableStudents = useMemo(
    () => students.filter((student) => student.role === "STUDENT" && !student.batchId),
    [students],
  );

  const selectableStudents = useMemo(() => {
    if (editingBatchId == null) {
      return availableStudents;
    }

    return students.filter(
      (student) => student.role === "STUDENT" && (!student.batchId || student.batchId === editingBatchId),
    );
  }, [availableStudents, editingBatchId, students]);

  const title = selectedCoachId
    ? selectedCoachName
      ? `${selectedCoachName} Batches`
      : "Coach Batches"
    : isCoach
      ? "My Batches"
      : "Batches";

  const description = selectedCoachId
    ? "View, create, edit, and delete batches for the selected coach."
    : isCoach
      ? "View and manage all batches assigned to you."
      : "Manage your coaching batches.";

  function toggleStudent(studentId: number, checked: boolean) {
    setForm((current) => {
      if (checked) {
        if (!isGroupBatch) {
          return { ...current, studentIds: [studentId] };
        }

        return { ...current, studentIds: [...current.studentIds, studentId] };
      }

      return { ...current, studentIds: current.studentIds.filter((id) => id !== studentId) };
    });
  }

  function openCreateDialog() {
    setEditingBatchId(null);
    setForm(emptyBatchForm);
    setDialogOpen(true);
  }

  function openEditDialog(batch: BatchResponse) {
    setEditingBatchId(batch.id);
    setForm({
      name: batch.name,
      type: batch.type,
      timeSlot: batch.timeSlot,
      studentLimit: String(batch.studentLimit),
      monthlyFeeInr: batch.monthlyFeeInr > 0 ? String(batch.monthlyFeeInr) : "",
      studentIds: batch.students.map((student) => student.id),
    });
    setDialogOpen(true);
  }

  async function handleSaveBatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isCoach && !selectedCoachId) {
      toast.error("Select a coach before saving a batch.");
      return;
    }

    if (isGroupBatch && !form.studentLimit.trim()) {
      toast.error("Please enter a student limit for the group batch.");
      return;
    }

    if (!form.monthlyFeeInr.trim()) {
      toast.error("Please enter the monthly fee for this batch.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        type: form.type,
        timeSlot: form.timeSlot.trim(),
        studentLimit: isGroupBatch ? Number(form.studentLimit) : undefined,
        monthlyFeeInr: Number(form.monthlyFeeInr),
        studentIds: form.studentIds,
      };

      const savedBatch = editingBatchId == null
        ? isCoach
          ? await createCoachBatch(payload)
          : await createBatch({
              ...payload,
              coachId: selectedCoachId!,
            })
        : isCoach
          ? await updateCoachBatch(editingBatchId, payload)
          : await updateBatch(editingBatchId, payload);

      setBatches((current) => {
        const filtered = current.filter((batch) => batch.id !== savedBatch.id);
        return [...filtered, normalizeBatch(savedBatch)].sort((left, right) => left.name.localeCompare(right.name));
      });

      setStudents((current) =>
        current.map((student) =>
          form.studentIds.includes(student.id)
            ? {
                ...student,
                batchId: savedBatch.id,
                batchName: savedBatch.name,
              }
            : editingBatchId != null && student.batchId === editingBatchId
              ? {
                  ...student,
                  batchId: null,
                  batchName: null,
                }
              : student,
        ),
      );

      setDialogOpen(false);
      setEditingBatchId(null);
      setForm(emptyBatchForm);
      toast.success(editingBatchId == null ? "Batch created successfully." : "Batch updated successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save batch right now.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteBatch(batch: BatchResponse) {
    setDeletingBatchId(batch.id);

    try {
      if (isCoach) {
        await deleteCoachBatch(batch.id);
      } else {
        await deleteBatch(batch.id);
      }
      setBatches((current) => current.filter((item) => item.id !== batch.id));
      setStudents((current) =>
        current.map((student) =>
          student.batchId === batch.id
            ? {
                ...student,
                batchId: null,
                batchName: null,
              }
            : student,
        ),
      );
      toast.success("Batch deleted successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete batch right now.";
      toast.error(message);
    } finally {
      setDeletingBatchId(null);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedCoachId ? (
              <Button variant="outline" onClick={() => navigate("/coaches")}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Coaches
              </Button>
            ) : null}

            {canManageBatches ? (
              <Dialog
                open={dialogOpen}
                onOpenChange={(open) => {
                  setDialogOpen(open);
                  if (!open) {
                    setEditingBatchId(null);
                    setForm(emptyBatchForm);
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button onClick={openCreateDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Batch
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingBatchId == null ? "Create Batch" : "Edit Batch"}</DialogTitle>
                    <DialogDescription>
                      {editingBatchId == null
                        ? isCoach
                          ? "Create a new batch under your coaching schedule and assign students."
                          : "Create a new batch for this coach and assign students."
                        : "Update the batch details, timing, and assigned students."}
                    </DialogDescription>
                  </DialogHeader>

                  <form className="space-y-5" onSubmit={handleSaveBatch}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <Label htmlFor="batch-name">Batch Name</Label>
                        <Input
                          id="batch-name"
                          className="mt-1.5"
                          placeholder="Example: Evening Strategy Group"
                          value={form.name}
                          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="batch-type">Batch Type</Label>
                        <Select
                          value={form.type}
                          onValueChange={(value: BatchType) => setForm((current) => ({ ...current, type: value }))}
                        >
                          <SelectTrigger id="batch-type" className="mt-1.5">
                            <SelectValue placeholder="Select batch type" />
                          </SelectTrigger>
                          <SelectContent>
                            {batchTypeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="mt-2 text-xs text-muted-foreground">{selectedTypeMeta.helper}</p>
                      </div>

                      <div>
                        <Label htmlFor="batch-time-slot">Time Slot</Label>
                        <Input
                          id="batch-time-slot"
                          className="mt-1.5"
                          placeholder="Mon, Wed, Fri - 6:00 PM to 7:00 PM"
                          value={form.timeSlot}
                          onChange={(event) => setForm((current) => ({ ...current, timeSlot: event.target.value }))}
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="batch-monthly-fee">Monthly Fee Per Student (INR)</Label>
                        <Input
                          id="batch-monthly-fee"
                          type="number"
                          min={1}
                          className="mt-1.5"
                          placeholder="1500"
                          value={form.monthlyFeeInr}
                          onChange={(event) => setForm((current) => ({ ...current, monthlyFeeInr: event.target.value }))}
                          required
                        />
                      </div>

                      {isGroupBatch ? (
                        <div>
                          <Label htmlFor="batch-limit">Student Limit</Label>
                          <Input
                            id="batch-limit"
                            type="number"
                            min={2}
                            className="mt-1.5"
                            placeholder="8"
                            value={form.studentLimit}
                            onChange={(event) => setForm((current) => ({ ...current, studentLimit: event.target.value }))}
                            required
                          />
                        </div>
                      ) : (
                        <div className="rounded-lg border bg-muted/35 p-3 text-sm text-muted-foreground">
                          Personal batches allow one student only.
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                        <Label>Assign Students</Label>
                          <p className="text-xs text-muted-foreground">
                            {isGroupBatch
                              ? "Choose students for this group batch."
                              : "Choose one student for this personal batch."}
                          </p>
                        </div>
                        <Badge variant="secondary" className="border-0 bg-primary/10 text-primary">
                          {form.studentIds.length} selected
                        </Badge>
                      </div>

                      <Card className="border-dashed">
                        <CardContent className="p-0">
                          {selectableStudents.length > 0 ? (
                            <ScrollArea className="h-60">
                              <div className="space-y-3 p-4">
                                {selectableStudents.map((student) => {
                                  const fullName = `${student.firstName} ${student.lastName}`.trim();
                                  const checked = form.studentIds.includes(student.id);

                                  return (
                                    <label
                                      key={student.id}
                                      className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40"
                                    >
                                      <Checkbox
                                        checked={checked}
                                        onCheckedChange={(value) => toggleStudent(student.id, value === true)}
                                      />
                                      <div className="min-w-0">
                                        <p className="font-medium">{fullName}</p>
                                        <p className="text-sm text-muted-foreground">{student.email}</p>
                                        <p className="text-xs text-muted-foreground">
                                          {student.phoneNumber || "No phone number"}
                                        </p>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                            </ScrollArea>
                        ) : (
                          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                            All students are already assigned to other batches.
                          </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" disabled={submitting}>
                        {submitting
                          ? editingBatchId == null
                            ? "Creating Batch..."
                            : "Saving Changes..."
                          : editingBatchId == null
                            ? "Create Batch"
                            : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            ) : null}
          </div>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            {visibleBatches.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Time Slot</TableHead>
                    <TableHead>Fee / Student</TableHead>
                    <TableHead>Coach</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Limit</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleBatches.map((batch) => (
                    <TableRow key={batch.id}>
                      <TableCell className="font-medium">
                        <div>
                          <p>{batch.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">Active batch</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="border-0 bg-secondary text-secondary-foreground">
                          {formatBatchType(batch.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>{batch.timeSlot}</TableCell>
                      <TableCell>{new Intl.NumberFormat("en-IN").format(batch.monthlyFeeInr)}</TableCell>
                      <TableCell>{batch.coachName}</TableCell>
                      <TableCell>
                        <div className="flex items-start gap-2">
                          <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{batch.studentCount} enrolled</p>
                            <p className="max-w-xs text-xs text-muted-foreground">
                              {batch.students.length > 0
                                ? batch.students.map((student) => `${student.firstName} ${student.lastName}`.trim()).join(", ")
                                : "No students added yet"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{batch.studentLimit}</TableCell>
                      <TableCell className="text-right">
                        {canManageBatches ? (
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => openEditDialog(batch)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </Button>

                            {isAdmin || isCoach ? (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete batch?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will remove the batch and unassign its students from it. You can later move them into a different batch.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteBatch(batch)}>
                                      {deletingBatchId === batch.id ? "Deleting..." : "Delete Batch"}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            ) : null}
                          </div>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="px-6 py-14 text-center">
                <h3 className="text-lg font-semibold">
                  {loading ? "Loading batches..." : "No batches to display"}
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                  {loading
                    ? "Fetching batches from the backend."
                    : selectedCoachId
                      ? "This coach does not have any batches assigned yet. Use Add Batch to create the first one."
                      : isCoach
                        ? "No batches are assigned to your account yet."
                        : "No batch records were returned by the backend yet."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {canManageBatches ? (
          <Card className="card-shadow border-dashed">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Available Students</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {availableStudents.length > 0
                  ? `${availableStudents.length} students are currently free to assign into new batches.`
                  : "Every student already belongs to a batch right now."}
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
