"use client";

import { useMemo, useRef, useEffect, useState } from "react";
import { format, isBefore, startOfDay } from "date-fns";
import { CalendarDays, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

type DateTimePickerProps = {
  date: string;        // "YYYY-MM-DD"
  time: string;        // "HH:MM:SS"
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
};

// All 24 hours (0-23) and all 60 minutes (0-59)
const HOURS   = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function parseTime(timeStr: string): { hour: number; minute: number } {
  if (!timeStr) return { hour: 8, minute: 0 };
  const [h, m] = timeStr.split(":").map(Number);
  return { hour: isNaN(h) ? 8 : h, minute: isNaN(m) ? 0 : m };
}

function formatDisplayTime(timeStr: string): string {
  if (!timeStr) return "";
  const { hour, minute } = parseTime(timeStr);
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${pad(minute)} ${period}`;
}

// A single scrollable column for hours or minutes
function ScrollColumn({
  items,
  selected,
  onSelect,
  label,
}: {
  items: number[];
  selected: number;
  onSelect: (v: number) => void;
  label: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Scroll selected item to centre on mount / when selected changes
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      selectedRef.current?.scrollIntoView({ block: "center", behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [selected]);

  return (
    <div className="flex flex-col items-center gap-1 w-16">
      {/* Column label */}
      <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 pb-1">
        {label}
      </span>

      {/* Scrollable list */}
      <div
        ref={listRef}
        className="h-40 overflow-y-auto scrollbar-hide flex flex-col items-center gap-0.5 w-full"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item) => {
          const isSelected = item === selected;
          return (
            <button
              key={item}
              ref={isSelected ? selectedRef : undefined}
              type="button"
              onClick={() => onSelect(item)}
              className={cn(
                "w-full rounded-lg py-1.5 text-center text-sm font-medium transition-all",
                isSelected
                  ? "bg-[#018D43] text-white font-extrabold scale-105 shadow-sm"
                  : "text-gray-600 hover:bg-emerald-50 hover:text-[#018D43]"
              )}
            >
              {pad(item)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DateTimePicker({
  date,
  time,
  onDateChange,
  onTimeChange,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);

  const selectedDate = useMemo(() => {
    if (!date) return undefined;
    const parsed = new Date(`${date}T00:00:00`);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  }, [date]);

  const { hour, minute } = useMemo(() => parseTime(time), [time]);

  const handleDateSelect = (value?: Date) => {
    onDateChange(value ? format(value, "yyyy-MM-dd") : "");
    // don't close — user still needs to pick time
  };

  const handleHourChange = (h: number) => {
    onTimeChange(`${pad(h)}:${pad(minute)}:00`);
  };

  const handleMinuteChange = (m: number) => {
    onTimeChange(`${pad(hour)}:${pad(m)}:00`);
  };

  // Summary label shown on the trigger button
  const triggerLabel = useMemo(() => {
    if (!date && !time) return null;
    const datePart = selectedDate ? format(selectedDate, "PPP") : "No date";
    const timePart = time ? formatDisplayTime(time) : "No time";
    return `${datePart} at ${timePart}`;
  }, [date, time, selectedDate]);

  return (
    <div className="space-y-2 md:col-span-2">
      <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
        <CalendarDays className="h-3.5 w-3.5" />
        Preferred Date &amp; Time
      </Label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              "w-full justify-between text-left font-normal h-10 px-3",
              !triggerLabel && "text-muted-foreground"
            )}
          >
            <span className="flex items-center gap-2 truncate">
              <CalendarDays className="h-4 w-4 text-[#018D43] shrink-0" />
              <span className="truncate">
                {triggerLabel ?? "Pick date & time"}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 text-gray-400 shrink-0 ml-2" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-auto p-0 rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
          align="start"
          sideOffset={6}
        >
          {/* ── Calendar ───────────────────────────────────────────── */}
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={(d) => isBefore(d, startOfDay(new Date()))}
          />

          {/* ── Divider ────────────────────────────────────────────── */}
          <div className="border-t border-gray-100 mx-3" />

          {/* ── Time spinner ───────────────────────────────────────── */}
          <div className="px-4 py-3">
            <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-3 text-center">
              Select Time
            </p>

            <div className="flex items-start justify-center gap-3">
              <ScrollColumn
                items={HOURS}
                selected={hour}
                onSelect={handleHourChange}
                label="Hour"
              />

              {/* Colon separator */}
              <div className="flex items-center h-40 pb-1">
                <span className="text-2xl font-black text-gray-300 select-none">:</span>
              </div>

              <ScrollColumn
                items={MINUTES}
                selected={minute}
                onSelect={handleMinuteChange}
                label="Min"
              />

              {/* AM/PM display */}
              <div className="flex flex-col items-center justify-center h-40 gap-2 pb-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 pb-1 opacity-0">
                  —
                </span>
                <div className="flex flex-col gap-1.5">
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all",
                      hour < 12
                        ? "bg-[#018D43] text-white shadow-sm"
                        : "text-gray-400 bg-gray-50"
                    )}
                  >
                    AM
                  </span>
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all",
                      hour >= 12
                        ? "bg-[#018D43] text-white shadow-sm"
                        : "text-gray-400 bg-gray-50"
                    )}
                  >
                    PM
                  </span>
                </div>
              </div>
            </div>

            {/* Current selection readout */}
            <div className="mt-3 text-center text-sm font-extrabold text-[#018D43]">
              {formatDisplayTime(time || `${pad(hour)}:${pad(minute)}:00`)}
            </div>
          </div>

          {/* ── Done button ────────────────────────────────────────── */}
          <div className="px-4 pb-4">
            <Button
              type="button"
              className="w-full bg-[#018D43] hover:bg-[#007436] text-white rounded-full font-bold py-2 text-sm"
              onClick={() => setOpen(false)}
              disabled={!date || !time}
            >
              {date && time
                ? `Confirm — ${format(selectedDate!, "d MMM")} at ${formatDisplayTime(time)}`
                : "Select date & time above"}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
