import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface HabitCalendarProps {
  completedDates: Date[];
  currentStreak: number;
  longestStreak: number;
}

const HabitCalendar = ({ completedDates, currentStreak, longestStreak }: HabitCalendarProps) => {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const isCompleted = (day: Date) => {
    return completedDates.some(date => isSameDay(date, day));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Progress Calendar</CardTitle>
            <CardDescription>{format(today, "MMMM yyyy")}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
              🔥 {currentStreak} day streak
            </Badge>
            <Badge variant="outline">
              🏆 Best: {longestStreak}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => (
            <div key={day} className="text-center text-xs font-medium text-muted-foreground p-2">
              {day}
            </div>
          ))}
          
          {days.map((day, idx) => {
            const completed = isCompleted(day);
            const isToday = isSameDay(day, today);
            const isCurrentMonth = isSameMonth(day, today);
            
            return (
              <div
                key={idx}
                className={`
                  aspect-square flex items-center justify-center rounded-lg text-sm
                  transition-all
                  ${!isCurrentMonth ? "text-muted-foreground/40" : ""}
                  ${isToday ? "ring-2 ring-primary" : ""}
                  ${completed ? "bg-success text-success-foreground font-semibold" : "bg-muted/30"}
                `}
              >
                {format(day, "d")}
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-success" />
            <span className="text-muted-foreground">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-muted/30" />
            <span className="text-muted-foreground">Incomplete</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HabitCalendar;