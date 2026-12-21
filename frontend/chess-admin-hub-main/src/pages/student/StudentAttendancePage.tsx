import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle2, XCircle, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchMyAttendance, type StudentAttendanceOverview } from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";

export default function StudentAttendancePage() {
  const [attendance, setAttendance] =
    useState<StudentAttendanceOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchMyAttendance(page, pageSize)
      .then((response) => {
        if (active) {
          setAttendance(response);
        }
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load attendance.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page]);

  const summary = attendance?.summary;
  const history = attendance?.history ?? [];

  const percentage = summary?.percentage ?? 0;
  const present = summary?.presentCount ?? 0;
  const absent = summary?.absentCount ?? 0;
  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Attendance</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your class attendance record
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="card-shadow">
            <CardContent className="p-5 text-center">
              <div className="text-3xl font-bold text-primary">
                {percentage.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Attendance Rate
              </p>
              <Progress value={percentage} className="mt-3 h-2" />
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{present}</p>
                <p className="text-xs text-muted-foreground">
                  Classes Attended
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{absent}</p>
                <p className="text-xs text-muted-foreground">Classes Missed</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Attendance History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Day</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {history.map((record) => {
                    const date = new Date(`${record.attendanceDate}T00:00:00`);

                    return (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium text-sm">
                          {date.toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>

                        <TableCell className="text-sm text-muted-foreground">
                          {date.toLocaleDateString("en-IN", {
                            weekday: "long",
                          })}
                        </TableCell>

                        <TableCell className="text-sm">
                          {record.batchName}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              record.present
                                ? "bg-success/10 text-success border-0"
                                : "bg-destructive/10 text-destructive border-0"
                            }
                          >
                            {record.present ? (
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                            ) : (
                              <XCircle className="mr-1 h-3 w-3" />
                            )}
                            {record.present ? "Present" : "Absent"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Showing {attendance?.history.length ?? 0} of{" "}
                {attendance?.totalElements ?? 0} records
              </p>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0 || loading}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={!attendance || attendance.last || loading}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
