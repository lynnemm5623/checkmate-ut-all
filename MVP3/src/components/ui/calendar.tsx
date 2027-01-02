import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"
import { cn } from "@/lib/utils"

const SELECTED = "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary"

// shadcn/ui Calendar. 모바일 터치에 맞춰 날짜 칸을 44px 높이로 키웠다.
function Calendar({ className, classNames, ...props }: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      data-slot="calendar"
      className={cn("w-full", className)}
      classNames={{
        months: "relative",
        month: "w-full",
        month_caption: "flex h-11 items-center justify-center",
        caption_label: "text-base font-bold",
        nav: "absolute inset-x-0 top-0 z-10 flex h-11 items-center justify-between pointer-events-none",
        button_previous:
          "press relative pointer-events-auto flex size-11 items-center justify-center rounded-md outline-none active:bg-accent hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-25",
        button_next:
          "press relative pointer-events-auto flex size-11 items-center justify-center rounded-md outline-none active:bg-accent hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-25",
        month_grid: "w-full table-fixed border-collapse",
        weekday: "py-1.5 text-xs font-normal text-muted-foreground",
        day: "p-0 py-0.5 text-center transition-colors duration-fast ease-standard",
        day_button:
          "relative inline-flex h-10 w-full items-center justify-center rounded-md text-sm tabular-nums transition-colors duration-fast ease-standard outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
        today: "[&>button]:font-bold [&>button]:underline [&>button]:underline-offset-4",
        disabled: "text-neutral-300",
        range_start:
          `bg-linear-to-r from-transparent from-50% to-neutral-200 to-50% ${SELECTED}`,
        range_end:
          `bg-linear-to-l from-transparent from-50% to-neutral-200 to-50% ${SELECTED}`,
        range_middle: "bg-neutral-200 [&>button]:hover:bg-neutral-300",
        ...classNames,
      }}
      // 이어지는 범위가 없는 하루 선택(종료일을 고르기 전의 시작일 등). 범위용 회색 배경은 뺀다.
      modifiersClassNames={{ single: `bg-none! ${SELECTED}` }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />,
      }}
      {...props}
    />
  )
}

export { Calendar }
