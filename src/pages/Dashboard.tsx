import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LogOut, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import HabitCard from "@/components/HabitCard";
import AddHabitDialog from "@/components/AddHabitDialog";
import HabitCalendar from "@/components/HabitCalendar";
import { startOfDay, isToday, parseISO } from "date-fns";
import heroImage from "@/assets/wellness-hero.jpg";

interface Habit {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  color: string;
}

interface HabitLog {
  id: string;
  habit_id: string;
  completed_at: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [username, setUsername] = useState("");

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      // Fetch profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();
      
      if (profile) setUsername(profile.username || "");

      // Fetch habits
      const { data: habitsData, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (habitsError) throw habitsError;
      setHabits(habitsData || []);

      // Fetch logs
      const { data: logsData, error: logsError } = await supabase
        .from("habit_logs")
        .select("*")
        .eq("user_id", user.id);

      if (logsError) throw logsError;
      setLogs(logsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
  };

  const isHabitCompletedToday = (habitId: string) => {
    return logs.some(
      (log) => log.habit_id === habitId && isToday(parseISO(log.completed_at))
    );
  };

  const calculateStreak = (habitId: string) => {
    const habitLogs = logs
      .filter((log) => log.habit_id === habitId)
      .map((log) => startOfDay(parseISO(log.completed_at)))
      .sort((a, b) => b.getTime() - a.getTime());

    if (habitLogs.length === 0) return 0;

    let streak = 0;
    let currentDate = startOfDay(new Date());

    for (const logDate of habitLogs) {
      if (logDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate = new Date(currentDate.getTime() - 86400000); // Subtract 1 day
      } else if (logDate.getTime() < currentDate.getTime()) {
        break;
      }
    }

    return streak;
  };

  const handleToggleHabit = async (habitId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const isCompleted = isHabitCompletedToday(habitId);

      if (isCompleted) {
        // Remove today's log
        const todayLog = logs.find(
          (log) => log.habit_id === habitId && isToday(parseISO(log.completed_at))
        );
        if (todayLog) {
          const { error } = await supabase
            .from("habit_logs")
            .delete()
            .eq("id", todayLog.id);

          if (error) throw error;
          toast.success("Habit unmarked");
        }
      } else {
        // Add today's log
        const { error } = await supabase.from("habit_logs").insert({
          habit_id: habitId,
          user_id: user.id,
          completed_at: new Date().toISOString(),
        });

        if (error) throw error;
        toast.success("Great job! Keep it up! 🎉");
      }

      fetchData();
    } catch (error) {
      console.error("Error toggling habit:", error);
      toast.error("Failed to update habit");
    }
  };

  const allCompletedDates = logs.map((log) => parseISO(log.completed_at));
  const currentStreak = habits.reduce((max, habit) => Math.max(max, calculateStreak(habit.id)), 0);
  const longestStreak = currentStreak; // Simplified for now

  const completionRate = habits.length > 0
    ? Math.round((habits.filter((h) => isHabitCompletedToday(h.id)).length / habits.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading your habits...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={heroImage}
          alt="Wellness Journey"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome back, {username || "Friend"}! 👋
            </h1>
            <p className="text-muted-foreground">
              Today is a new opportunity to build better habits
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-lg p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Progress</p>
                <p className="text-3xl font-bold text-primary">{completionRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          <div className="bg-card rounded-lg p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="text-3xl font-bold text-success">{currentStreak} days</p>
              </div>
              <span className="text-4xl">🔥</span>
            </div>
          </div>
          
          <div className="bg-card rounded-lg p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Habits</p>
                <p className="text-3xl font-bold text-accent">{habits.length}</p>
              </div>
              <span className="text-4xl">✨</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Today's Habits</h2>
          <div className="flex gap-3">
            <AddHabitDialog onHabitAdded={fetchData} />
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Habits Grid */}
        {habits.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-lg border">
            <p className="text-xl text-muted-foreground mb-4">No habits yet!</p>
            <p className="text-muted-foreground mb-6">
              Start your wellness journey by creating your first habit
            </p>
            <AddHabitDialog onHabitAdded={fetchData} />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  isCompleted={isHabitCompletedToday(habit.id)}
                  streak={calculateStreak(habit.id)}
                  onToggle={() => handleToggleHabit(habit.id)}
                  onDelete={fetchData}
                />
              ))}
            </div>

            {/* Calendar */}
            <HabitCalendar
              completedDates={allCompletedDates}
              currentStreak={currentStreak}
              longestStreak={longestStreak}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;