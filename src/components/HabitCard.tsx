import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface HabitCardProps {
  habit: {
    id: string;
    name: string;
    description: string | null;
    icon: string;
    category: string;
    color: string;
  };
  isCompleted: boolean;
  streak: number;
  onToggle: () => void;
  onDelete: () => void;
}

const HabitCard = ({ habit, isCompleted, streak, onToggle, onDelete }: HabitCardProps) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("habits")
        .delete()
        .eq("id", habit.id);

      if (error) throw error;
      
      toast.success("Habit deleted");
      onDelete();
    } catch (error) {
      toast.error("Failed to delete habit");
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card 
      className="group relative overflow-hidden transition-all hover:shadow-lg"
      style={{
        borderColor: isCompleted ? habit.color : undefined,
        borderWidth: isCompleted ? '2px' : undefined,
      }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="text-3xl p-2 rounded-lg"
              style={{ backgroundColor: `${habit.color}20` }}
            >
              {habit.icon}
            </div>
            <div>
              <CardTitle className="text-lg">{habit.name}</CardTitle>
              <CardDescription className="text-sm">{habit.category}</CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {habit.description && (
          <p className="text-sm text-muted-foreground">{habit.description}</p>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {streak > 0 && (
              <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                🔥 {streak} day streak
              </Badge>
            )}
          </div>
          
          <Button
            size="lg"
            variant={isCompleted ? "default" : "outline"}
            onClick={onToggle}
            className={
              isCompleted
                ? "bg-success hover:bg-success/90 text-success-foreground"
                : ""
            }
          >
            <Check className={`h-5 w-5 mr-2 ${isCompleted ? "animate-in zoom-in-50" : ""}`} />
            {isCompleted ? "Done!" : "Complete"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HabitCard;