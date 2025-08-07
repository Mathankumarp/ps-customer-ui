import { useState } from "react";
import { CalendarIcon, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from "date-fns";
import { cn } from "@/lib/utils";

interface DateRangeFilterProps {
  selectedPeriod: 'Month' | 'Week' | 'Day';
  onPeriodChange: (period: 'Month' | 'Week' | 'Day') => void;
  startDate?: Date;
  endDate?: Date;
  onDateRangeChange: (startDate: Date, endDate: Date) => void;
}

export function DateRangeFilter({
  selectedPeriod,
  onPeriodChange,
  startDate,
  endDate,
  onDateRangeChange
}: DateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handlePeriodChange = (period: 'Month' | 'Week' | 'Day') => {
    onPeriodChange(period);
    
    if (period === 'Week' || period === 'Day') {
      const now = new Date();
      const monthStart = startOfMonth(now);
      onDateRangeChange(monthStart, now);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={selectedPeriod} onValueChange={(value: 'Month' | 'Week' | 'Day') => handlePeriodChange(value)}>
        <SelectTrigger className="w-[120px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Month">Month</SelectItem>
          <SelectItem value="Week">Week</SelectItem>
          <SelectItem value="Day">Day</SelectItem>
        </SelectContent>
      </Select>

      {(selectedPeriod === 'Week' || selectedPeriod === 'Day') && (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal",
                !startDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate && endDate ? (
                `${format(startDate, "MMM dd")} - ${format(endDate, "MMM dd")}`
              ) : (
                <span>Pick a date range</span>
              )}
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={{
                from: startDate,
                to: endDate,
              }}
              onSelect={(range) => {
                if (range?.from && range?.to) {
                  onDateRangeChange(range.from, range.to);
                  setIsOpen(false);
                }
              }}
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}