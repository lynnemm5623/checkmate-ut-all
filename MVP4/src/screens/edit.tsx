import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { CardContent, Card } from "@/components/ui/card"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { ShiftFields } from "@/components/shift-fields"
import { draftOf, useStore } from "@/store"
import { durationMs, easing } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { dateText, hoursText, paidMinutes, shiftText, validateRecord, type Shift, type TimeChoice } from "@/data"

// 세 선택지는 같은 스타일이며, 고른 항목에만 선택 표시를 한다
function Option({
  title,
  time,
  source,
  checked,
  onSelect,
  children,
}: {
  title: string
  time?: Shift
  source?: string
  checked: boolean
  onSelect: () => void
  children?: React.ReactNode
}) {
  return (
    <Card
      className={cn(
        "gap-0 py-0 transition-colors duration-fast ease-standard has-[input[type=radio]:focus-visible]:ring-[3px] has-[input[type=radio]:focus-visible]:ring-ring/50",
        checked && "border-foreground"
      )}
    >
      <label className="flex cursor-pointer items-center gap-3 px-5 py-4">
        <input type="radio" name="actual-time" className="sr-only" checked={checked} onChange={onSelect} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">{title}</span>
          {time && <span className="mt-1 block text-base tabular-nums">{shiftText(time)}</span>}
          {source && <span className="mt-0.5 block text-sm text-muted-foreground">{source}</span>}
        </span>
        <span
          aria-hidden
          className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-fast ease-standard", checked ? "border-foreground" : "border-neutral-400")}
        >
          <span className={cn("size-2.5 rounded-full bg-foreground transition-opacity duration-fast ease-standard", !checked && "opacity-0")} />
        </span>
      </label>
      {children}
    </Card>
  )
}

export function EditScreen() {
  const { state, checklist, back, pickTime, patchDraft, saveRecord } = useStore()
  const record = checklist.find((i) => i.id === state.item)!.record!
  const { choice, shift } = draftOf(state, record)
  const invalid = validateRecord(shift, record.breakMin)
  const error = shift.start && shift.end ? invalid : null
  const selected = choice === "manual" ? (invalid ? null : shift) : choice && record[choice]
  const reduced = useReducedMotion()
  const option = (id: TimeChoice) => ({ checked: choice === id, onSelect: () => pickTime(record, id) })

  return (
    <>
      <AppBar title="실제 근무시간 확인" onBack={back} />
      <Body className="bg-neutral-50 pt-4">
        <p className="text-sm font-medium">{dateText(record.date)}</p>
        <h2 id="time-question" className="mt-1 text-xl leading-snug font-bold">
          몇 시부터 몇 시까지 일했나요?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">실제로 일한 시간을 선택해 주세요.</p>

        <div role="radiogroup" aria-labelledby="time-question" className="mt-4 space-y-2">
          <Option title="예정 근무시간" time={record.planned} source="등록된 근무일정" {...option("planned")} />
          {record.detected && <Option title="자동 감지된 출퇴근시간" time={record.detected} source="위치 기반 출퇴근 기록" {...option("detected")} />}
          <Option title="직접 입력하기" {...option("manual")}>
            <AnimatePresence initial={false}>
              {choice === "manual" && (
                <motion.div
                  className="overflow-hidden"
                  initial={{ height: reduced ? "auto" : 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: reduced ? "auto" : 0, opacity: 0 }}
                  transition={{ duration: durationMs("normal") / 1000, ease: easing("standard") }}
                >
                  <CardContent className="pb-4">
                    {/* 직접 입력해 확정한 기록을 다시 열 때는 저장한 시간이 나오므로 표시하지 않는다 */}
                    {record.choice !== "manual" && (
                      <p className="mb-4 text-sm text-muted-foreground">
                        {record.detected ? "자동으로 기록된 출퇴근시간을 불러왔어요." : "예정된 근무시간을 불러왔어요."}
                      </p>
                    )}
                    <ShiftFields target={dateText(record.date)} shift={shift} error={error} onChange={(p) => patchDraft(record, p)} />
                    <dl className="mt-2 space-y-2.5 border-t pt-4 text-sm" aria-live="polite">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">휴게시간</dt>
                        <dd className="font-medium">{record.breakMin === null ? "미등록" : hoursText(record.breakMin)}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="text-muted-foreground">총 근무시간 (휴게시간 제외)</dt>
                        <dd className="text-base font-semibold tabular-nums">{invalid ? "-" : hoursText(paidMinutes(shift, record.breakMin))}</dd>
                      </div>
                    </dl>
                  </CardContent>
                </motion.div>
              )}
            </AnimatePresence>
          </Option>
        </div>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" disabled={!selected} onClick={() => choice && selected && saveRecord(record.key, selected, choice)}>
          근무 기록 저장하기
        </Button>
      </BottomBar>
    </>
  )
}
