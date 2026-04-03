import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, User } from "lucide-react";

const schedule = [
  { day: "Monday", time: "7:00 AM – 8:30 AM", topic: "Opening Repertoire", coach: "GM Vishal Anand", location: "Hall A" },
  { day: "Wednesday", time: "7:00 AM – 8:30 AM", topic: "Middlegame Strategy", coach: "GM Vishal Anand", location: "Hall A" },
  { day: "Friday", time: "7:00 AM – 8:30 AM", topic: "Endgame Techniques", coach: "GM Vishal Anand", location: "Hall A" },
  { day: "Saturday", time: "10:00 AM – 12:00 PM", topic: "Practice Tournament", coach: "IM Priya Sharma", location: "Main Hall" },
];

const upcoming = [
  { date: "Mar 28, 2026", event: "Inter-Academy Tournament", type: "Tournament" },
  { date: "Apr 5, 2026", event: "Monthly Assessment", type: "Assessment" },
  { date: "Apr 12, 2026", event: "Guest Lecture: GM Strategies", type: "Special" },
];

export default function StudentSchedulePage() {
  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Schedule</h1>
          <p className="text-sm text-muted-foreground mt-1">Your weekly classes and upcoming events</p>
        </div>

        <div>
          <h2 className="text-lg font-medium mb-4">Weekly Classes</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {schedule.map((s, i) => (
              <Card key={i} className="card-shadow hover:card-shadow-hover transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm">{s.day}</h3>
                    <Badge variant="secondary" className="text-xs">{s.topic}</Badge>
                  </div>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{s.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5" />
                      <span>{s.coach}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{s.location}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-medium mb-4">Upcoming Events</h2>
          <Card className="card-shadow">
            <CardContent className="p-0 divide-y divide-border">
              {upcoming.map((e, i) => (
                <div key={i} className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-medium">{e.event}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{e.date}</p>
                  </div>
                  <Badge
                    className={
                      e.type === "Tournament"
                        ? "bg-primary/10 text-primary border-0"
                        : e.type === "Assessment"
                        ? "bg-warning/10 text-warning border-0"
                        : "bg-success/10 text-success border-0"
                    }
                  >
                    {e.type}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </StudentLayout>
  );
}
