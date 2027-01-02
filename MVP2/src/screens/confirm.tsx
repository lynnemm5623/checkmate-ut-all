import { Button } from "@/components/ui/button"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { useStore } from "@/store"
import { formatShift, hoursText, shiftMinutes, shiftOf, weekMinutes } from "@/data"

export function ConfirmScreen() {
  const { state, back, editDay, save } = useStore()
  const s = state.draft
  const rows = [
    { key: "days", label: "근무 요일", value: `매주 ${s.days.join(" · ")}`, sub: "", onEdit: () => editDay("days") },
    ...s.days.map((d) => ({
      key: d as string,
      label: `${d}요일`,
      value: formatShift(shiftOf(s, d)),
      sub: hoursText(shiftMinutes(shiftOf(s, d))),
      onEdit: () => editDay(d),
    })),
  ]
  return (
    <>
      <AppBar title="정기 근무일정 확인" onBack={back} />
      <Body className="pt-2">
        <h2 className="text-xl leading-snug font-bold">이 내용으로 저장할까요?</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">저장하면 매주 같은 요일과 시간에 근무가 등록돼요.</p>
        <ul className="mt-6 divide-y rounded-xl border">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <span className="text-sm text-muted-foreground">
                  {r.label}
                  {r.sub && ` · ${r.sub}`}
                </span>
                <p className="mt-1 text-base font-semibold tabular-nums">{r.value}</p>
              </div>
              <Button variant="outline" size="sm" className="h-9 shrink-0" aria-label={`${r.label} 수정`} onClick={r.onEdit}>
                수정
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-muted p-4">
          <div>
            <p className="text-sm font-semibold">주간 근무시간 합계</p>
            <p className="mt-0.5 text-xs text-muted-foreground">휴게시간 제외 전</p>
          </div>
          <p className="text-xl font-bold">{hoursText(weekMinutes(s))}</p>
        </div>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={save}>
          정기 근무일정 저장하기
        </Button>
      </BottomBar>
    </>
  )
}
