import * as React from "react"
import { AlertCircle, Copy, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AppBar, Body, BottomBar, FrameContext } from "@/components/shell"
import { ShiftFields } from "@/components/shift-fields"
import { useStore } from "@/store"
import { EMPTY_SHIFT, WEEKDAYS, hoursText, shiftMinutes, shiftOf, sortDays, validateShift, type Day, type Shift } from "@/data"

function DayPicker({ options, value, onChange, label }: { options: Day[]; value: Day[]; onChange: (d: Day[]) => void; label: string }) {
  return (
    <ToggleGroup type="multiple" value={value} onValueChange={(v) => onChange(v as Day[])} aria-label={label}>
      {options.map((d) => (
        <ToggleGroupItem key={d} value={d} aria-label={`${d}요일`}>
          {d}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function SetupScreen() {
  const { state, back, go, setDays, patchShift, restoreDay, toast, dismissToast } = useStore()
  const { draft, focusDay } = state
  const [submitted, setSubmitted] = React.useState(false)
  const cards = React.useRef<Partial<Record<Day, HTMLElement | null>>>({})
  const top = React.useRef<HTMLDivElement>(null)

  // 확인 화면에서 특정 요일을 수정하러 왔으면 그 카드로 이동
  React.useEffect(() => {
    if (focusDay === "days") top.current?.scrollIntoView({ block: "start" })
    else if (focusDay) cards.current[focusDay]?.scrollIntoView({ block: "center" })
  }, [focusDay])

  // 실행 취소를 기다리는 요일. 화면을 떠나면 토스트도 닫는다
  const undoable = React.useRef<Day | null>(null)
  const dismissRef = React.useRef(dismissToast)
  React.useEffect(() => () => dismissRef.current(), [])

  // 요일 버튼과 카드의 X가 함께 쓰는 선택 변경. 입력한 시간이 있던 요일을 빼면 실행 취소를 띄운다
  const changeDays = (next: Day[]) => {
    const removed = draft.days.find((d) => !next.includes(d))
    setDays(next)
    if (undoable.current && next.includes(undoable.current)) {
      undoable.current = null
      dismissToast()
    }
    if (!removed) return
    const shift = shiftOf(draft, removed)
    if (!shift.start && !shift.end) return
    undoable.current = removed
    toast(`${removed}요일 근무시간을 삭제했어요.`, {
      label: "실행 취소",
      onClick: () => {
        undoable.current = null
        restoreDay(removed, shift)
      },
    })
  }

  // 누락은 다음을 눌렀을 때, 시각 순서 오류는 둘 다 입력한 즉시 알린다
  const errorOf = (d: Day) => {
    const s = shiftOf(draft, d)
    return submitted || (s.start && s.end) ? validateShift(s) : null
  }

  const next = () => {
    setSubmitted(true)
    if (!draft.days.length) return top.current?.scrollIntoView({ block: "start" })
    const bad = draft.days.find((d) => validateShift(shiftOf(draft, d)))
    if (bad) return cards.current[bad]?.scrollIntoView({ block: "center", behavior: "smooth" })
    // 확인 화면 아래에 이 화면이 남아 있으므로, 떠날 때의 정리를 직접 한다
    setSubmitted(false)
    dismissToast()
    go("confirm")
  }

  return (
    <>
      <AppBar title="근무 요일 및 시간 설정" onBack={() => { dismissToast(); back() }} />
      <Body className="pt-1 pb-3">
        <div ref={top}>
          <h2 className="text-xl font-bold">근무 요일</h2>
          <p className="mt-1 text-sm text-muted-foreground">매주 근무하는 요일을 모두 선택해 주세요.</p>
          <div className="mt-3">
            <DayPicker options={WEEKDAYS} value={draft.days} onChange={changeDays} label="근무 요일" />
          </div>
          {submitted && !draft.days.length && (
            <p role="alert" className="mt-2 flex gap-1 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              근무 요일을 하나 이상 선택해 주세요.
            </p>
          )}
        </div>

        <div className="mt-5 flex min-h-9 items-center justify-between gap-2">
          <h2 className="text-xl font-bold">근무시간</h2>
          {draft.days.length > 1 && <BulkApply days={draft.days} onApply={patchShift} />}
        </div>
        {draft.days.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
            요일을 선택하면 시간을 입력할 수 있어요.
          </div>
        ) : (
          <ul className="mt-2 space-y-2">
            {draft.days.map((d) => {
              const s = shiftOf(draft, d)
              const min = shiftMinutes(s)
              return (
                <li key={d} ref={(el) => { cards.current[d] = el }} className={`rounded-xl border px-3 ${d === focusDay ? "border-primary" : ""}`}>
                  <div className="flex h-11 items-center">
                    <h3 className="flex-1 font-semibold">{d}요일</h3>
                    {min > 0 && <span className="text-sm text-muted-foreground">{hoursText(min)}</span>}
                    <button
                      type="button"
                      onClick={() => changeDays(draft.days.filter((x) => x !== d))}
                      aria-label={`${d}요일 삭제`}
                      className="press relative -mr-3 flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <ShiftFields target={`${d}요일`} shift={s} error={errorOf(d)} onChange={(p) => patchShift([d], p)} />
                </li>
              )
            })}
          </ul>
        )}
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={next}>
          다음
        </Button>
      </BottomBar>
    </>
  )
}

function BulkApply({ days, onApply }: { days: Day[]; onApply: (days: Day[], shift: Shift) => void }) {
  const frame = React.useContext(FrameContext)
  const { toast, dismissToast } = useStore()
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState<Day[]>([])
  const [shift, setShift] = React.useState<Shift>(EMPTY_SHIFT)
  const [submitted, setSubmitted] = React.useState(false)
  const error = submitted || (shift.start && shift.end) ? validateShift(shift) : null

  const start = () => {
    dismissToast()
    setPicked([])
    setShift(EMPTY_SHIFT)
    setSubmitted(false)
    setOpen(true)
  }
  const apply = () => {
    setSubmitted(true)
    if (!picked.length || validateShift(shift)) return
    onApply(picked, shift)
    setOpen(false)
    toast(`${picked.join(" · ")}요일에 적용했어요.`)
  }

  return (
    <>
      <Button variant="outline" size="sm" className="h-9" onClick={start}>
        <Copy /> 시간 일괄 적용
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        {/* 첫 요일 버튼에 자동 포커스가 가면 브라우저가 화면 전체를 밀어 올려 등장 모션이 깨진다. 시트 자체에 스크롤 없이 포커스한다 */}
        <SheetContent
          container={frame}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            ;(e.currentTarget as HTMLElement).focus({ preventScroll: true })
          }}
          className="outline-none"
        >
          <SheetHeader className="pr-12">
            <SheetTitle>시간 일괄 적용</SheetTitle>
            <SheetDescription>선택한 요일의 근무시간이 아래 시간으로 바뀌어요.</SheetDescription>
          </SheetHeader>
          <div className="space-y-5 overflow-y-auto px-5 pt-2">
            <div>
              <p className="mb-2 text-sm leading-none font-medium">적용할 요일</p>
              <DayPicker options={days} value={picked} onChange={(v) => setPicked(sortDays(v))} label="적용할 요일" />
              {submitted && !picked.length && (
                <p role="alert" className="mt-2 text-sm text-destructive">적용할 요일을 선택해 주세요.</p>
              )}
            </div>
            <ShiftFields
              target={picked.length ? `${picked.join(" · ")}요일` : "여러 요일"}
              shift={shift}
              error={error}
              onChange={(p) => setShift((s) => ({ ...s, ...p }))}
            />
          </div>
          <div className="shrink-0 p-5 pb-7">
            <Button size="lg" className="w-full" onClick={apply}>
              적용하기
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
