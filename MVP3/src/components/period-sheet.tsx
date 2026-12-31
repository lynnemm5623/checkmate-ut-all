import * as React from "react"
import { ko } from "react-day-picker/locale"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { FrameContext } from "@/components/shell"
import { useStore } from "@/store"
import { MIN_DATE, TODAY, dateText, daysInRange, presetRange, type PeriodOption } from "@/data"

interface Draft {
  option: PeriodOption
  from?: Date
  to?: Date
}

export function PeriodSheet() {
  const { state, setSheet } = useStore()
  const frame = React.useContext(FrameContext)
  return (
    <Sheet open={state.sheetOpen} onOpenChange={setSheet}>
      <SheetContent container={frame} onOpenAutoFocus={(e) => e.preventDefault()}>
        <PeriodForm />
      </SheetContent>
    </Sheet>
  )
}

// 시트를 열 때마다 새로 만들어져, 적용하지 않고 닫은 선택은 남지 않는다
function PeriodForm() {
  const { state, applyPeriod } = useStore()
  const [draft, setDraft] = React.useState<Draft>(state.period)
  const [month, setMonth] = React.useState(state.period.to)
  const { option, from, to } = draft

  const choose = (v: string) => {
    if (v === "this" || v === "last") {
      const range = presetRange(v)
      setDraft({ option: v, ...range })
      setMonth(range.from)
    } else if (v === "custom") {
      setDraft({ option: "custom" })
    }
  }

  // 첫 번째는 시작일, 두 번째는 종료일. 시작일보다 앞선 날을 누르면 시작일을 바꾼다.
  const pick = (day: Date) =>
    setDraft((d) =>
      d.from && !d.to && day >= d.from ? { option: "custom", from: d.from, to: day } : { option: "custom", from: day }
    )

  return (
    <>
      <SheetHeader>
        <SheetTitle>급여 산정 기간 선택</SheetTitle>
        <SheetDescription className="sr-only">예상 급여를 계산할 시작일과 종료일을 선택하세요.</SheetDescription>
      </SheetHeader>
      <div className="min-h-0 flex-1 overflow-y-auto px-5">
        <ToggleGroup type="single" value={option} onValueChange={choose} aria-label="기간 옵션">
          <ToggleGroupItem value="this">이번 달</ToggleGroupItem>
          <ToggleGroupItem value="last">지난달</ToggleGroupItem>
          <ToggleGroupItem value="custom">직접 선택</ToggleGroupItem>
        </ToggleGroup>
        {/* 6주인 달에도 시트 높이와 이동 버튼 위치가 변하지 않도록 높이를 고정 */}
        <Calendar
          className="mt-3 min-h-[344px]"
          mode="range"
          locale={ko}
          weekStartsOn={1}
          today={TODAY}
          month={month}
          onMonthChange={setMonth}
          startMonth={MIN_DATE}
          endMonth={TODAY}
          disabled={{ before: MIN_DATE, after: TODAY }}
          selected={from ? { from, to } : undefined}
          // 라이브러리는 종료일까지 있어야 양 끝을 강조하므로, 시작일만 골랐을 때도 바로 표시한다
          modifiers={{ single: from && (!to || +from === +to) ? from : false }}
          onSelect={(_, day) => pick(day)}
        />
      </div>
      <div className="shrink-0 border-t px-5 pt-3 pb-6">
        <div className="mb-3 flex min-h-11 items-center justify-between gap-3" aria-live="polite">
          <span className="text-sm text-muted-foreground">선택한 기간</span>
          <span className="text-right text-sm font-semibold tabular-nums">
            {from && to ? (
              <>
                {dateText(from)} ~ {dateText(to)}
                <span className="block text-xs font-normal text-muted-foreground">
                  {from.getFullYear() === to.getFullYear() ? `${to.getFullYear()}년` : `${from.getFullYear()}년 ~ ${to.getFullYear()}년`} · 총{" "}
                  {daysInRange(from, to)}일
                </span>
              </>
            ) : from ? (
              <>
                {dateText(from)} ~ <span className="font-normal text-muted-foreground">종료일 선택</span>
              </>
            ) : (
              <span className="font-normal text-muted-foreground">시작일과 종료일을 선택해 주세요</span>
            )}
          </span>
        </div>
        <Button
          size="lg"
          className="w-full"
          disabled={!from || !to}
          onClick={() => from && to && applyPeriod({ option, from, to })}
        >
          적용하기
        </Button>
      </div>
    </>
  )
}
