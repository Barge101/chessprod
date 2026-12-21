import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Pencil, Plus, Trash2, Users } from "lucide-react";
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
  deleteCoach,
  deleteBatch,
  deleteCoachBatch,
  fetchCoach,
  fetchAllBatches,
  fetchCoachBatches,
  fetchCoachStudents,
  fetchAllStudents,
  getStoredUser,
  updateCoach,
  updateBatch,
  updateCoachBatch,
  type BatchResponse,
  type BatchType,
  type UpdateCoachPayload,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { normalizePhoneNumberInput } from "@/lib/phone";

interface CoachBatchesLocationState {
  coachName?: string;
}

interface BatchFormState {
  name: string;
  type: BatchType;
  selectedDays: string[];
  startTime: string;
  endTime: string;
  studentLimit: string;
  monthlyFeeInr: string;
  studentIds: number[];
}

interface CoachFormState {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  alternatePhoneNumber: string;
  address: string;
  chessComUsername: string;
}

const emptyBatchForm: BatchFormState = {
  name: "",
  type: "ONLINE_GROUP",
  selectedDays: [],
  startTime: "",
  endTime: "",
  studentLimit: "",
  monthlyFeeInr: "",
  studentIds: [],
};

const emptyCoachForm: CoachFormState = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  alternatePhoneNumber: "",
  address: "",
  chessComUsername: "",
};

const emptyStudentSearch = "";

const batchTypeOptions: Array<{ value: BatchType; label: string; helper: string }> = [
  { value: "ONLINE_GROUP", label: "Online Group", helper: "Shared online class with multiple students." },
  { value: "ONLINE_PERSONAL", label: "Online Personal", helper: "One-on-one online coaching." },
  { value: "OFFLINE_GROUP", label: "Offline Group", helper: "Shared classroom batch." },
  { value: "OFFLINE_PERSONAL", label: "Offline Personal", helper: "One-on-one offline session." },
];

const dayOptions = [
  { value: "MON", label: "Mon" },
  { value: "TUE", label: "Tue" },
  { value: "WED", label: "Wed" },
  { value: "THU", label: "Thu" },
  { value: "FRI", label: "Fri" },
  { value: "SAT", label: "Sat" },
  { value: "SUN", label: "Sun" },
];

const timeOptions = [
  "06:00",
  "06:30",
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];

function formatTimeLabel(value: string) {
  const [hourText, minute] = value.split(":");
  const hour = Number(hourText);
  if (Number.isNaN(hour) || !minute) {
    return value;
  }

  const suffix = hour >= 12 ? "PM" : "AM";
  const normalizedHour = hour % 12 || 12;
  return `${normalizedHour}:${minute} ${suffix}`;
}

function buildTimeSlotLabel(selectedDays: string[], startTime: string, endTime: string) {
  const days = dayOptions
    .filter((day) => selectedDays.includes(day.value))
    .map((day) => day.label)
    .join(", ");

  if (!days || !startTime || !endTime) {
    return "";
  }

  return `${days} | ${formatTimeLabel(startTime)} - ${formatTimeLabel(endTime)}`;
}

function parseTimeSlot(value: string | null | undefined) {
  const fallback = {
    selectedDays: [] as string[],
    startTime: "",
    endTime: "",
  };

  if (!value) {
    return fallback;
  }

  const [daysPart, timePart] = value.split("|").map((part) => part.trim());
  if (!daysPart || !timePart) {
    return fallback;
  }

  const selectedDays = daysPart
    .split(",")
    .map((day) => day.trim().toLowerCase())
    .map((day) => dayOptions.find((option) => option.label.toLowerCase() === day)?.value)
    .filter((day): day is string => Boolean(day));

  const normalizedTimePart = timePart.toUpperCase().replace(/\s+/g, " ").trim();
  const match = normalizedTimePart.match(
    /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/,
  );

  if (!match) {
    return {
      selectedDays,
      startTime: "",
      endTime: "",
    };
  }

  const [, startHour, startMinute = "00", startMeridiem, endHour, endMinute = "00", endMeridiem] = match;

  function toTwentyFourHour(hourText: string, minuteText: string, meridiem: string) {
    let hour = Number(hourText);
    if (meridiem === "AM") {
      hour = hour === 12 ? 0 : hour;
    } else {
      hour = hour === 12 ? 12 : hour + 12;
    }

    return `${String(hour).padStart(2, "0")}:${minuteText}`;
  }

  return {
    selectedDays,
    startTime: toTwentyFourHour(startHour, startMinute, startMeridiem),
    endTime: toTwentyFourHour(endHour, endMinute, endMeridiem),
  };
}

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

function valueOrNA(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? "NA" : value;
}

function mapCoachToForm(coach: UserProfileResponse): CoachFormState {
  return {
    firstName: coach.firstName,
    lastName: coach.lastName,
    email: coach.email,
    phoneNumber: coach.phoneNumber ?? "",
    alternatePhoneNumber: coach.alternatePhoneNumber ?? "",
    address: coach.address ?? "",
    chessComUsername: coach.chessComProfile?.username ?? "",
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
  const [studentSearchTerm, setStudentSearchTerm] = useState(emptyStudentSearch);
  const [selectedCoach, setSelectedCoach] = useState<UserProfileResponse | null>(null);
  const [coachDialogOpen, setCoachDialogOpen] = useState(false);
  const [coachSubmitting, setCoachSubmitting] = useState(false);
  const [coachDeleting, setCoachDeleting] = useState(false);
  const [coachForm, setCoachForm] = useState<CoachFormState>(emptyCoachForm);

  const selectedTypeMeta = batchTypeOptions.find((option) => option.value === form.type) ?? batchTypeOptions[0];
  const isGroupBatch = form.type === "ONLINE_GROUP" || form.type === "OFFLINE_GROUP";
  const canManageBatches = isCoach || (isAdmin && selectedCoachId != null);
  const parsedStudentLimit = isGroupBatch ? Number(form.studentLimit) : 1;
  const hasValidGroupLimit = !isGroupBatch || (Number.isInteger(parsedStudentLimit) && parsedStudentLimit >= 2);

  useEffect(() => {
    let active = true;

    const batchesPromise = isCoach ? fetchCoachBatches() : fetchAllBatches();
    const studentsPromise = isCoach ? fetchCoachStudents() : fetchAllStudents();

    const coachPromise = isAdmin && selectedCoachId != null ? fetchCoach(selectedCoachId) : Promise.resolve(null);

    Promise.all([batchesPromise, studentsPromise, coachPromise])
      .then(([batchResponse, studentResponse, coachResponse]) => {
        if (!active) {
          return;
        }

        setBatches(batchResponse.map(normalizeBatch));
        setStudents(studentResponse);
        setSelectedCoach(coachResponse);
        setCoachForm(coachResponse ? mapCoachToForm(coachResponse) : emptyCoachForm);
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
  }, [isCoach, isAdmin, selectedCoachId]);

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

  useEffect(() => {
    if (!isGroupBatch) {
      return;
    }

    if (!hasValidGroupLimit) {
      setForm((current) => ({
        ...current,
        studentIds: [],
      }));
      return;
    }

    setForm((current) => ({
      ...current,
      studentIds: current.studentIds.slice(0, parsedStudentLimit),
    }));
  }, [hasValidGroupLimit, isGroupBatch, parsedStudentLimit]);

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

  const filteredSelectableStudents = useMemo(() => {
    const query = studentSearchTerm.trim().toLowerCase();
    if (!query) {
      return selectableStudents;
    }

    return selectableStudents.filter((student) =>
      `${student.firstName} ${student.lastName}`.trim().toLowerCase().includes(query),
    );
  }, [selectableStudents, studentSearchTerm]);

  const title = selectedCoachId
    ? selectedCoach
      ? `${selectedCoach.firstName} ${selectedCoach.lastName}`.trim() + " Batches"
      : selectedCoachName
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
      const currentIsGroupBatch = current.type === "ONLINE_GROUP" || current.type === "OFFLINE_GROUP";
      const currentLimit = Number(current.studentLimit);
      const currentHasValidGroupLimit = !currentIsGroupBatch || (Number.isInteger(currentLimit) && currentLimit >= 2);

      if (currentIsGroupBatch && !currentHasValidGroupLimit) {
        return current;
      }

      if (checked) {
        if (!currentIsGroupBatch) {
          return { ...current, studentIds: [studentId] };
        }

        if (current.studentIds.includes(studentId)) {
          return current;
        }

        if (current.studentIds.length >= currentLimit) {
          return current;
        }

        return { ...current, studentIds: [...current.studentIds, studentId] };
      }

      return { ...current, studentIds: current.studentIds.filter((id) => id !== studentId) };
    });
  }

  function toggleDay(day: string) {
    setForm((current) => ({
      ...current,
      selectedDays: current.selectedDays.includes(day)
        ? current.selectedDays.filter((value) => value !== day)
        : [...current.selectedDays, day],
    }));
  }

  function openCreateDialog() {
    setEditingBatchId(null);
    setForm(emptyBatchForm);
    setStudentSearchTerm(emptyStudentSearch);
    setDialogOpen(true);
  }

  function openEditDialog(batch: BatchResponse) {
    const parsedTimeSlot = parseTimeSlot(batch.timeSlot);

    setEditingBatchId(batch.id);
    setForm({
      name: batch.name,
      type: batch.type,
      selectedDays: parsedTimeSlot.selectedDays,
      startTime: parsedTimeSlot.startTime,
      endTime: parsedTimeSlot.endTime,
      studentLimit: String(batch.studentLimit),
      monthlyFeeInr: batch.monthlyFeeInr > 0 ? String(batch.monthlyFeeInr) : "",
      studentIds: batch.students.map((student) => student.id),
    });
    setStudentSearchTerm(emptyStudentSearch);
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

    if (form.selectedDays.length === 0) {
      toast.error("Please select at least one day.");
      return;
    }

    if (!form.startTime || !form.endTime) {
      toast.error("Please select the start and end times.");
      return;
    }

    if (form.startTime >= form.endTime) {
      toast.error("End time must be later than start time.");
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
        timeSlot: buildTimeSlotLabel(form.selectedDays, form.startTime, form.endTime),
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

  async function handleSaveCoach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedCoach) {
      return;
    }

    setCoachSubmitting(true);

    try {
      const payload: UpdateCoachPayload = {
        firstName: coachForm.firstName.trim(),
        lastName: coachForm.lastName.trim(),
        email: coachForm.email.trim(),
        phoneNumber: coachForm.phoneNumber.trim(),
        alternatePhoneNumber: coachForm.alternatePhoneNumber.trim(),
        address: coachForm.address.trim(),
        chessComUsername: coachForm.chessComUsername.trim(),
      };

      const savedCoach = await updateCoach(selectedCoach.id, payload);
      setSelectedCoach(savedCoach);
      setCoachForm(mapCoachToForm(savedCoach));
      setBatches((current) =>
        current.map((batch) =>
          batch.coachId === savedCoach.id
            ? { ...batch, coachName: `${savedCoach.firstName} ${savedCoach.lastName}`.trim() }
            : batch,
        ),
      );
      setCoachDialogOpen(false);
      toast.success("Coach updated successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update coach right now.";
      toast.error(message);
    } finally {
      setCoachSubmitting(false);
    }
  }

  async function handleDeleteCoach() {
    if (!selectedCoach) {
      return;
    }

    setCoachDeleting(true);

    try {
      await deleteCoach(selectedCoach.id);
      toast.success("Coach deleted successfully.");
      navigate("/coaches", { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete coach right now.";
      toast.error(message);
    } finally {
      setCoachDeleting(false);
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

            {canManageBatches && !selectedCoachId ? (
              <Dialog
                open={dialogOpen}
                onOpenChange={(open) => {
                  setDialogOpen(open);
                  if (!open) {
                    setEditingBatchId(null);
                    setForm(emptyBatchForm);
                    setStudentSearchTerm(emptyStudentSearch);
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button onClick={openCreateDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Batch
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[88vh] max-w-2xl overflow-hidden p-0">
                  <DialogHeader>
                    <div className="px-6 pt-6">
                    <DialogTitle>{editingBatchId == null ? "Create Batch" : "Edit Batch"}</DialogTitle>
                    <DialogDescription>
                      {editingBatchId == null
                        ? isCoach
                          ? "Create a new batch under your coaching schedule and assign students."
                          : "Create a new batch for this coach and assign students."
                        : "Update the batch details, timing, and assigned students."}
                    </DialogDescription>
                    </div>
                  </DialogHeader>

                  <form className="max-h-[calc(88vh-88px)] overflow-y-auto px-6 pb-6" onSubmit={handleSaveBatch}>
                    <div className="grid gap-3 sm:grid-cols-2">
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

                      <div className="sm:col-span-2">
                        <Label>Schedule</Label>
                        <div className="mt-2 grid gap-3 lg:grid-cols-[minmax(0,1fr)_160px_160px] lg:items-start">
                          <div className="flex flex-wrap gap-1.5">
                            {dayOptions.map((day) => {
                              const selected = form.selectedDays.includes(day.value);

                              return (
                                <Button
                                  key={day.value}
                                  type="button"
                                  variant={selected ? "default" : "outline"}
                                  size="sm"
                                  className="h-8 min-w-11 px-3"
                                  onClick={() => toggleDay(day.value)}
                                >
                                  {day.label}
                                </Button>
                              );
                            })}
                          </div>

                          <Select
                            value={form.startTime}
                            onValueChange={(value) => setForm((current) => ({ ...current, startTime: value }))}
                          >
                            <SelectTrigger id="batch-start-time" className="h-8">
                              <SelectValue placeholder="Start time" />
                            </SelectTrigger>
                            <SelectContent>
                              {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {formatTimeLabel(time)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <Select
                            value={form.endTime}
                            onValueChange={(value) => setForm((current) => ({ ...current, endTime: value }))}
                          >
                            <SelectTrigger id="batch-end-time" className="h-8">
                              <SelectValue placeholder="End time" />
                            </SelectTrigger>
                            <SelectContent>
                              {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {formatTimeLabel(time)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {form.selectedDays.length > 0 && form.startTime && form.endTime ? (
                          <p className="text-xs text-muted-foreground">
                            Schedule: {buildTimeSlotLabel(form.selectedDays, form.startTime, form.endTime)}
                          </p>
                        ) : null}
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

                    <div className="mt-4 space-y-3">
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

                      <div className="relative">
                        <Input
                          placeholder="Search students..."
                          value={studentSearchTerm}
                          onChange={(event) => setStudentSearchTerm(event.target.value)}
                        />
                      </div>

                      {isGroupBatch && !hasValidGroupLimit ? (
                        <p className="text-xs text-muted-foreground">
                          Enter the batch limit first to enable student selection.
                        </p>
                      ) : null}

                      <Card className="border-dashed">
                        <CardContent className="p-0">
                          {filteredSelectableStudents.length > 0 ? (
                            <ScrollArea className="h-40">
                              <div className="space-y-2 p-3">
                                {filteredSelectableStudents.map((student) => {
                                  const fullName = `${student.firstName} ${student.lastName}`.trim();
                                  const checked = form.studentIds.includes(student.id);
                                  const disableSelection = isGroupBatch
                                    && (!hasValidGroupLimit || (!checked && form.studentIds.length >= parsedStudentLimit));

                                  return (
                                    <label
                                      key={student.id}
                                      className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
                                        disableSelection ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-muted/40"
                                      }`}
                                    >
                                            <Checkbox
                                              checked={checked}
                                              disabled={disableSelection}
                                              onCheckedChange={(value) => toggleStudent(student.id, value === true)}
                                            />
                                            <p className="font-medium">{fullName}</p>
                                          </label>
                                        );
                                      })}
                                    </div>
                                  </ScrollArea>
                                ) : (
                                  <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                                    {selectableStudents.length > 0
                                      ? "No students matched your search."
                                      : "All students are already assigned to other batches."}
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

        {selectedCoachId && selectedCoach ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <Card className="card-shadow">
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
                <div>
                  <CardTitle className="text-base">Coach Details</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedCoach.email}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCoachDialogOpen(true)}>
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
                        <AlertDialogTitle>Delete coach?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Coaches can only be deleted after all of their batches have been removed or reassigned.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteCoach}>
                          {coachDeleting ? "Deleting..." : "Delete Coach"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">WhatsApp Number</span>
                  <span className="font-medium text-right">{valueOrNA(selectedCoach.phoneNumber)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Alternate Mobile Number</span>
                  <span className="font-medium text-right">{valueOrNA(selectedCoach.alternatePhoneNumber)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-right">{valueOrNA(selectedCoach.address)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Batches</span>
                  <span className="font-medium text-right">{visibleBatches.length}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Students</span>
                  <span className="font-medium text-right">
                    {visibleBatches.reduce((total, batch) => total + batch.studentCount, 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="border-0 bg-success/10 text-success">
                    {selectedCoach.status || "ACTIVE"}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Chess.com Profile</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedCoach.chessComProfile ? (
                  <div className="grid gap-5 md:grid-cols-[auto_1fr]">
                    {selectedCoach.chessComProfile.avatar ? (
                      <img
                        src={selectedCoach.chessComProfile.avatar}
                        alt=""
                        className="h-24 w-24 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-md bg-secondary text-lg font-semibold">
                        {selectedCoach.chessComProfile.username.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-semibold">
                            {selectedCoach.chessComProfile.title
                              ? `${selectedCoach.chessComProfile.title} ${selectedCoach.chessComProfile.username}`
                              : selectedCoach.chessComProfile.username}
                          </h2>
                          {selectedCoach.chessComProfile.url ? (
                            <a
                              href={selectedCoach.chessComProfile.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-muted-foreground hover:text-primary"
                              aria-label={`Open ${selectedCoach.chessComProfile.username} on Chess.com`}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          ) : null}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {valueOrNA(selectedCoach.chessComProfile.name)}
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 text-sm">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">League</span>
                          <span className="font-medium text-right">{valueOrNA(selectedCoach.chessComProfile.league)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">Followers</span>
                          <span className="font-medium text-right">{selectedCoach.chessComProfile.followers ?? 0}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">Location</span>
                          <span className="font-medium text-right">{valueOrNA(selectedCoach.chessComProfile.location)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">Last Online</span>
                          <span className="font-medium text-right">
                            {formatChessComDate(selectedCoach.chessComProfile.lastOnlineAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No Chess.com profile is linked yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        ) : null}

        {selectedCoachId && canManageBatches ? (
          <div className="flex justify-end">
            <Dialog
              open={dialogOpen}
              onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) {
                  setEditingBatchId(null);
                  setForm(emptyBatchForm);
                  setStudentSearchTerm(emptyStudentSearch);
                }
              }}
            >
              <DialogTrigger asChild>
                <Button onClick={openCreateDialog}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Batch
                </Button>
              </DialogTrigger>
                  <DialogContent className="max-h-[88vh] max-w-2xl overflow-hidden p-0">
                    <DialogHeader>
                      <div className="px-6 pt-6">
                      <DialogTitle>{editingBatchId == null ? "Create Batch" : "Edit Batch"}</DialogTitle>
                      <DialogDescription>
                        {editingBatchId == null
                          ? isCoach
                            ? "Create a new batch under your coaching schedule and assign students."
                            : "Create a new batch for this coach and assign students."
                          : "Update the batch details, timing, and assigned students."}
                      </DialogDescription>
                      </div>
                    </DialogHeader>

                <form className="max-h-[calc(88vh-88px)] overflow-y-auto px-6 pb-6" onSubmit={handleSaveBatch}>
                  <div className="grid gap-3 sm:grid-cols-2">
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

                    <div className="sm:col-span-2">
                      <Label>Schedule</Label>
                      <div className="mt-2 grid gap-3 lg:grid-cols-[minmax(0,1fr)_160px_160px] lg:items-start">
                        <div className="flex flex-wrap gap-1.5">
                          {dayOptions.map((day) => {
                            const selected = form.selectedDays.includes(day.value);

                            return (
                              <Button
                                key={day.value}
                                type="button"
                                variant={selected ? "default" : "outline"}
                                size="sm"
                                className="h-8 min-w-11 px-3"
                                onClick={() => toggleDay(day.value)}
                              >
                                {day.label}
                              </Button>
                            );
                          })}
                        </div>

                        <Select
                          value={form.startTime}
                          onValueChange={(value) => setForm((current) => ({ ...current, startTime: value }))}
                        >
                          <SelectTrigger id="batch-start-time" className="h-8">
                            <SelectValue placeholder="Start time" />
                          </SelectTrigger>
                          <SelectContent>
                            {timeOptions.map((time) => (
                              <SelectItem key={time} value={time}>
                                {formatTimeLabel(time)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Select
                          value={form.endTime}
                          onValueChange={(value) => setForm((current) => ({ ...current, endTime: value }))}
                        >
                          <SelectTrigger id="batch-end-time" className="h-8">
                            <SelectValue placeholder="End time" />
                          </SelectTrigger>
                          <SelectContent>
                            {timeOptions.map((time) => (
                              <SelectItem key={time} value={time}>
                                {formatTimeLabel(time)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {form.selectedDays.length > 0 && form.startTime && form.endTime ? (
                        <p className="text-xs text-muted-foreground">
                          Schedule: {buildTimeSlotLabel(form.selectedDays, form.startTime, form.endTime)}
                        </p>
                      ) : null}
                    </div>

                    {isGroupBatch ? (
                      <>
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
                        <div>
                          <Label htmlFor="batch-monthly-fee">Monthly Fee Per Student (INR)</Label>
                          <Input
                            id="batch-monthly-fee"
                            type="number"
                            min={1}
                            className="mt-1.5"
                            placeholder="2500"
                            value={form.monthlyFeeInr}
                            onChange={(event) => setForm((current) => ({ ...current, monthlyFeeInr: event.target.value }))}
                            required
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="rounded-lg border bg-muted/35 p-3 text-sm text-muted-foreground">
                          Personal batches allow one student only.
                        </div>
                        <div>
                          <Label htmlFor="batch-monthly-fee">Monthly Fee Per Student (INR)</Label>
                          <Input
                            id="batch-monthly-fee"
                            type="number"
                            min={1}
                            className="mt-1.5"
                            placeholder="2500"
                            value={form.monthlyFeeInr}
                            onChange={(event) => setForm((current) => ({ ...current, monthlyFeeInr: event.target.value }))}
                            required
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-4 space-y-3">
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

                    <div className="relative">
                      <Input
                        placeholder="Search students..."
                        value={studentSearchTerm}
                        onChange={(event) => setStudentSearchTerm(event.target.value)}
                      />
                    </div>

                    {isGroupBatch && !hasValidGroupLimit ? (
                      <p className="text-xs text-muted-foreground">
                        Enter the batch limit first to enable student selection.
                      </p>
                    ) : null}

                    <Card className="border-dashed">
                      <CardContent className="p-0">
                        {filteredSelectableStudents.length > 0 ? (
                          <ScrollArea className="h-40">
                            <div className="space-y-2 p-3">
                              {filteredSelectableStudents.map((student) => {
                                const fullName = `${student.firstName} ${student.lastName}`.trim();
                                const checked = form.studentIds.includes(student.id);
                                const disableSelection = isGroupBatch
                                  && (!hasValidGroupLimit || (!checked && form.studentIds.length >= parsedStudentLimit));

                                return (
                                  <label
                                    key={student.id}
                                    className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
                                      disableSelection ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-muted/40"
                                    }`}
                                  >
                                    <Checkbox
                                      checked={checked}
                                      disabled={disableSelection}
                                      onCheckedChange={(value) => toggleStudent(student.id, value === true)}
                                    />
                                    <p className="font-medium">{fullName}</p>
                                  </label>
                                );
                              })}
                            </div>
                          </ScrollArea>
                        ) : (
                          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                            {selectableStudents.length > 0
                              ? "No students matched your search."
                              : "All students are already assigned to other batches."}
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
          </div>
        ) : null}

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
                          <div>
                            <p className="text-sm font-medium">{batch.studentCount} enrolled</p>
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

        <Dialog
          open={coachDialogOpen}
          onOpenChange={(open) => {
            setCoachDialogOpen(open);
            if (!open && selectedCoach) {
              setCoachForm(mapCoachToForm(selectedCoach));
            }
          }}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Coach</DialogTitle>
              <DialogDescription>Update coach details and linked Chess.com username.</DialogDescription>
            </DialogHeader>

            <form className="space-y-4" onSubmit={handleSaveCoach}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="coach-detail-first-name">First Name</Label>
                  <Input
                    id="coach-detail-first-name"
                    className="mt-1.5"
                    value={coachForm.firstName}
                    onChange={(event) => setCoachForm((current) => ({ ...current, firstName: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="coach-detail-last-name">Last Name</Label>
                  <Input
                    id="coach-detail-last-name"
                    className="mt-1.5"
                    value={coachForm.lastName}
                    onChange={(event) => setCoachForm((current) => ({ ...current, lastName: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="coach-detail-email">Email</Label>
                  <Input
                    id="coach-detail-email"
                    type="email"
                    className="mt-1.5"
                    value={coachForm.email}
                    onChange={(event) => setCoachForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="coach-detail-phone">WhatsApp Number</Label>
                  <Input
                    id="coach-detail-phone"
                    type="tel"
                    className="mt-1.5"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={coachForm.phoneNumber}
                    onChange={(event) =>
                      setCoachForm((current) => ({
                        ...current,
                        phoneNumber: normalizePhoneNumberInput(event.target.value),
                      }))
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="coach-detail-alternate-phone">Alternate Mobile Number</Label>
                  <Input
                    id="coach-detail-alternate-phone"
                    type="tel"
                    className="mt-1.5"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={coachForm.alternatePhoneNumber}
                    onChange={(event) =>
                      setCoachForm((current) => ({
                        ...current,
                        alternatePhoneNumber: normalizePhoneNumberInput(event.target.value),
                      }))
                    }
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <Label htmlFor="coach-detail-chess-com">Chess.com Username</Label>
                  <Input
                    id="coach-detail-chess-com"
                    className="mt-1.5"
                    value={coachForm.chessComUsername}
                    onChange={(event) => setCoachForm((current) => ({ ...current, chessComUsername: event.target.value }))}
                    placeholder="for example, gothamchess"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="coach-detail-address">Address</Label>
                  <Input
                    id="coach-detail-address"
                    className="mt-1.5"
                    value={coachForm.address}
                    onChange={(event) => setCoachForm((current) => ({ ...current, address: event.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={coachSubmitting}>
                  {coachSubmitting ? "Saving Changes..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
