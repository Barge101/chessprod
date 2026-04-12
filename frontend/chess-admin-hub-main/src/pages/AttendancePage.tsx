import { useEffect, useMemo, useState } from "react";
import { CalendarDays, LoaderCircle, Save } from "lucide-react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/sonner";
import {
  fetchCoachAttendance,
  fetchCoachBatches,
  getStoredUser,
  saveCoachAttendance,
  type AttendanceStudent,
  type BatchResponse,
} from "@/lib/auth";

export default function AttendancePage() {
  const user = getStoredUser();
  const isCoach = user?.role === "COACH";
  const today = new Date().toLocaleDateString("en-CA");

  const [batches, setBatches] = useState<BatchResponse[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState(today);
  const [attendance, setAttendance] = useState<AttendanceStudent[]>([]);
  const [attendanceSaved, setAttendanceSaved] = useState(false);
  const [attendanceLocked, setAttendanceLocked] = useState(false);
  const [loadingBatches, setLoadingBatches] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!isCoach) {
      setLoadingBatches(false);
      return;
    }

    let active = true;

    fetchCoachBatches()
      .then((response) => {
        if (!active) {
          return;
        }

        setBatches(response);
        setSelectedBatchId((current) => current || (response[0] ? String(response[0].id) : ""));
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        const message = error instanceof Error ? error.message : "Unable to load coach batches right now.";
        toast.error(message);
      })
      .finally(() => {
        if (active) {
          setLoadingBatches(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isCoach]);

  useEffect(() => {
    if (!isCoach || !selectedBatchId || !selectedDate) {
      setAttendance([]);
      setAttendanceSaved(false);
      setAttendanceLocked(false);
      return;
    }

    let active = true;
    setLoadingAttendance(true);

    fetchCoachAttendance(Number(selectedBatchId), selectedDate)
      .then((response) => {
        if (!active) {
          return;
        }

        setAttendance(response.students);
        setAttendanceSaved(response.saved);
        setAttendanceLocked(response.locked);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        setAttendance([]);
        setAttendanceSaved(false);
        setAttendanceLocked(false);
        const message = error instanceof Error ? error.message : "Unable to load attendance right now.";
        toast.error(message);
      })
      .finally(() => {
        if (active) {
          setLoadingAttendance(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isCoach, selectedBatchId, selectedDate]);

  const selectedBatch = useMemo(
    () => batches.find((batch) => String(batch.id) === selectedBatchId) ?? null,
    [batches, selectedBatchId],
  );

  const presentStudents = useMemo(() => attendance.filter((student) => student.present), [attendance]);
  const absentStudents = useMemo(() => attendance.filter((student) => !student.present), [attendance]);
  const isSaveDisabled = !selectedBatchId || attendance.length === 0 || attendanceLocked || saving || loadingAttendance;

  function toggle(studentId: number) {
    if (attendanceLocked) {
      return;
    }

    setAttendance((prev) =>
      prev.map((student) =>
        student.studentId === studentId
          ? { ...student, present: !student.present }
          : student,
      ),
    );
  }

  async function handleSaveAttendance() {
    if (!selectedBatchId) {
      return;
    }

    setSaving(true);

    try {
      const response = await saveCoachAttendance({
        batchId: Number(selectedBatchId),
        attendanceDate: selectedDate,
        students: attendance.map((student) => ({
          studentId: student.studentId,
          present: student.present,
        })),
      });

      setAttendance(response.students);
      setAttendanceSaved(response.saved);
      setAttendanceLocked(response.locked);
      setConfirmOpen(false);
      toast.success("Attendance saved successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save attendance right now.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Attendance</h1>
          <p className="mt-1 text-sm text-muted-foreground">Mark daily attendance for batches</p>
        </div>

        {!isCoach ? (
          <Card className="card-shadow">
            <CardContent className="p-6 text-sm text-muted-foreground">
              Coach attendance marking is available for coach logins.
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="card-shadow">
              <CardContent className="p-5">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="w-56">
                    <Label>Select Batch</Label>
                    <Select
                      value={selectedBatchId}
                      onValueChange={setSelectedBatchId}
                      disabled={loadingBatches || batches.length === 0}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder={loadingBatches ? "Loading batches..." : "Select batch"} />
                      </SelectTrigger>
                      <SelectContent>
                        {batches.map((batch) => (
                          <SelectItem key={batch.id} value={String(batch.id)}>
                            {batch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-44">
                    <Label>Date</Label>
                    <div className="relative mt-1.5">
                      <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="date"
                        value={selectedDate}
                        max={today}
                        onChange={(event) => setSelectedDate(event.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="text-base font-medium">
                    {selectedBatch?.name ?? "Select a Batch"} - {presentStudents.length}/{attendance.length} Present
                  </CardTitle>
                  {attendanceLocked ? (
                    <span className="text-xs font-medium text-muted-foreground">
                      Saved past attendance cannot be edited
                    </span>
                  ) : attendanceSaved ? (
                    <span className="text-xs font-medium text-emerald-600">
                      Attendance already saved for this date
                    </span>
                  ) : null}
                </div>
              </CardHeader>

              <CardContent>
                {loadingAttendance ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Loading attendance...
                  </div>
                ) : !selectedBatchId ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    Select a batch to see its students.
                  </div>
                ) : attendance.length === 0 ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    No students are assigned to this batch yet.
                  </div>
                ) : (
                  <div className="space-y-1">
                    {attendance.map((student) => {
                      const name = `${student.firstName} ${student.lastName}`.trim();

                      return (
                        <div
                          key={student.studentId}
                          className="flex items-center justify-between rounded-lg px-3 py-3 transition-colors hover:bg-secondary/50"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                                student.present ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {name.split(" ").map((part) => part[0]).join("")}
                            </div>
                            <div>
                              <span className="text-sm font-medium">{name}</span>
                              <p className="text-xs text-muted-foreground">{student.email}</p>
                              {student.chessComProfile ? (
                                <p className="text-xs text-muted-foreground">
                                  Chess.com: {student.chessComProfile.username}
                                  {student.chessComProfile.league ? ` · ${student.chessComProfile.league}` : ""}
                                </p>
                              ) : null}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-xs ${student.present ? "text-success" : "text-muted-foreground"}`}>
                              {student.present ? "Present" : "Absent"}
                            </span>
                            <Switch
                              checked={student.present}
                              onCheckedChange={() => toggle(student.studentId)}
                              disabled={attendanceLocked}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button onClick={() => setConfirmOpen(true)} disabled={isSaveDisabled}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Attendance
                  </Button>
                  {attendanceLocked ? (
                    <p className="text-sm text-muted-foreground">
                      This previous date already has saved attendance, so editing is disabled.
                    </p>
                  ) : attendanceSaved ? (
                    <p className="text-sm text-muted-foreground">
                      You can still update today&apos;s attendance if needed.
                    </p>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm attendance save?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Please confirm the attendance summary before saving it.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="space-y-4 text-sm">
                  <div>
                    <p className="font-medium">Batch</p>
                    <p className="text-muted-foreground">{selectedBatch?.name ?? "-"}</p>
                  </div>

                  <div>
                    <p className="font-medium">Date</p>
                    <p className="text-muted-foreground">{selectedDate}</p>
                  </div>

                  <div>
                    <p className="font-medium">Present</p>
                    <p className="text-muted-foreground">
                      {presentStudents.length > 0
                        ? presentStudents.map((student) => `${student.firstName} ${student.lastName}`.trim()).join(", ")
                        : "No students marked present"}
                    </p>
                  </div>

                  <div>
                    <p className="font-medium">Absent</p>
                    <p className="text-muted-foreground">
                      {absentStudents.length > 0
                        ? absentStudents.map((student) => `${student.firstName} ${student.lastName}`.trim()).join(", ")
                        : "No students marked absent"}
                    </p>
                  </div>
                </div>

                <AlertDialogFooter>
                  <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSaveAttendance} disabled={saving}>
                    {saving ? "Saving..." : "Confirm Save"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
