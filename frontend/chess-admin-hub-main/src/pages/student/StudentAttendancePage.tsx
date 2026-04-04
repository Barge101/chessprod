import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, XCircle, TrendingUp } from "lucide-react";

const stats = { total: 48, present: 42, absent: 6, percentage: 87.5 };

const history = [
  { date: "Mar 26, 2026", day: "Wednesday", status: "Present" },
  { date: "Mar 24, 2026", day: "Monday", status: "Present" },
  { date: "Mar 22, 2026", day: "Saturday", status: "Present" },
  { date: "Mar 21, 2026", day: "Friday", status: "Present" },
  { date: "Mar 19, 2026", day: "Wednesday", status: "Absent" },
  { date: "Mar 17, 2026", day: "Monday", status: "Present" },
  { date: "Mar 15, 2026", day: "Saturday", status: "Present" },
  { date: "Mar 14, 2026", day: "Friday", status: "Absent" },
  { date: "Mar 12, 2026", day: "Wednesday", status: "Present" },
  { date: "Mar 10, 2026", day: "Monday", status: "Present" },
];

export default function StudentAttendancePage() {
  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Attendance</h1>
          <p className="text-sm text-muted-foreground mt-1">Track your class attendance record</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="card-shadow">
            <CardContent className="p-5 text-center">
              <div className="text-3xl font-bold text-primary">{stats.percentage}%</div>
              <p className="text-xs text-muted-foreground mt-1">Attendance Rate</p>
              <Progress value={stats.percentage} className="mt-3 h-2" />
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.present}</p>
                <p className="text-xs text-muted-foreground">Classes Attended</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.absent}</p>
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-sm">{h.date}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{h.day}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          h.status === "Present"
                            ? "bg-success/10 text-success border-0"
                            : "bg-destructive/10 text-destructive border-0"
                        }
                      >
                        {h.status === "Present" ? (
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                        ) : (
                          <XCircle className="h-3 w-3 mr-1" />
                        )}
                        {h.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
