import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AppBar, Body } from "@/components/shell"
import { BottomNav } from "@/components/bottom-nav"
import { useStore } from "@/store"
import { TODAY, WEEKDAYS, WORKPLACE, dateText, formatShift, hoursText, sameDate, shiftMinutes, shiftOn } from "@/data"
import { cn } from "@/lib/utils"

export function CalendarScreen() {
  const { state, back } = useStore()
  const [month, setMonth] = React.useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1))
  const [selected, setSelected] = React.useState(TODAY)
  const y = month.getFullYear()
  const m = month.getMonth()
  const lead = (month.getDay() + 6) % 7 // 월요일 시작
  const last = new Date(y, m + 1, 0).getDate()
  const shift = shiftOn(state.saved, selected)

  const move = (n: number) => {
    const first = new Date(y, m + n, 1)
    setMonth(first)
    setSelected(first.getFullYear() === TODAY.getFullYear() && first.getMonth() === TODAY.getMonth() ? TODAY : first)
  }

  return (
    <>
      <AppBar title="근무 캘린더" onBack={back} />
      <Body className="pt-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" className="size-11" aria-label="이전 달" onClick={() => move(-1)}>
            <ChevronLeft className="size-5" />
          </Button>
          <h2 className="text-lg font-bold">
            {y}년 {m + 1}월
          </h2>
          <Button variant="ghost" size="icon" className="size-11" aria-label="다음 달" onClick={() => move(1)}>
            <ChevronRight className="size-5" />
          </Button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center text-xs text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-1.5">{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`e${i}`} />
          ))}
          {Array.from({ length: last }, (_, i) => {
            const date = new Date(y, m, i + 1)
            const s = shiftOn(state.saved, date)
            const on = sameDate(date, selected)
            const today = sameDate(date, TODAY)
            return (
              <button
                key={i}
                onClick={() => setSelected(date)}
                aria-pressed={on}
                aria-label={`${dateText(date)}${today ? " 오늘" : ""}${s ? ` 근무 ${formatShift(s)}` : ""}`}
                className="flex h-13 flex-col items-center gap-0.5 rounded-md pt-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full text-sm transition-colors duration-fast ease-standard",
                    today && "border border-neutral-400 font-semibold",
                    on && "border-0 bg-primary font-semibold text-primary-foreground"
                  )}
                >
                  {i + 1}
                </span>
                {s && <span className="rounded bg-neutral-200 px-1 text-[10px] leading-4 font-medium tabular-nums">{s.start}</span>}
              </button>
            )
          })}
        </div>

        <section className="mt-4 border-t pt-4" aria-live="polite">
          <h3 className="font-semibold">{dateText(selected)}</h3>
          {shift ? (
            <div className="mt-3 rounded-lg bg-muted p-4">
              <p className="text-xs text-muted-foreground">정기 근무</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{formatShift(shift)}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {WORKPLACE.name} · {hoursText(shiftMinutes(shift))}
              </p>
            </div>
          ) : (
            <div className="mt-3 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
              {state.saved ? "예정된 근무가 없어요." : "등록된 근무 일정이 없어요."}
            </div>
          )}
        </section>
      </Body>
      <BottomNav active="근무" />
    </>
  )
}
