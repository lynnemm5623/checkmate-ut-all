import { AlertCircle, CheckCircle2, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { CardButton } from "@/components/card-button"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/store"
import { PERIOD_TEXT, isEditReflected } from "@/data"

export function CheckScreen() {
  const { state, checklist, checkDone, back, openItem, finishCheck } = useStore()
  const total = checklist.length
  const need = checklist.filter((i) => i.status === "need").length
  const passed = total - need // 이상 없음 + 확인 완료

  return (
    <>
      <AppBar title="급여 사전점검" onBack={back} />
      <Body className="bg-neutral-50 pt-4">
        <h2 className="text-xl leading-snug font-bold">{checkDone ? "급여 사전점검을 완료했어요" : "내 근로조건과 근무 기록을 점검해 보세요"}</h2>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">급여 산정 기간 {PERIOD_TEXT}</p>

        <Card className="mt-4 py-4">
          <CardContent>
            <div className="flex items-baseline justify-between text-sm font-semibold">
              <h3>점검 현황</h3>
              <span className="tabular-nums">
                {passed} / {total} 완료
              </span>
            </div>
            <Progress
              value={(passed / total) * 100}
              aria-label="점검 현황"
              className={checkDone ? "status-colors mt-2 bg-success/15" : "status-colors mt-2"}
              indicatorClassName={checkDone ? "bg-success" : undefined}
            />
            <p aria-live="polite" className={`status-colors mt-3 flex items-center gap-1 text-sm font-medium ${checkDone ? "text-success" : "text-attention-foreground"}`}>
              {checkDone ? <CheckCircle2 className="size-4 animate-in fade-in-0 zoom-in-85 fill-mode-backwards duration-slow ease-enter [--tw-animation-delay:var(--transition-duration-normal)]" /> : <AlertCircle className="size-4" />}
              {checkDone ? "확인이 필요한 항목을 모두 점검했어요." : `확인 필요 ${need}개`}
            </p>
            {checkDone && isEditReflected(state.records) && (
              <p className="mt-1 text-sm text-muted-foreground">수정한 근무 기록을 예상 급여에 반영했어요.</p>
            )}
          </CardContent>
        </Card>

        <h3 className="mt-6 text-sm font-semibold">점검 항목</h3>
        <p className="mt-1 mb-3 text-sm text-muted-foreground">근로조건과 근무 기록을 바탕으로 점검 항목을 만들었어요.</p>
        <ul className="space-y-2">
          {checklist.map((i) => (
            <li key={i.id}>
              <CardButton
                onClick={() => openItem(i.id)}
                className={i.status === "need" ? "border-attention/40 bg-attention-soft py-4 group-active:bg-attention-soft" : "py-4"}
              >
                <CardContent className="flex items-center gap-2 pr-4">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold">{i.title}</span>
                      <StatusBadge status={i.status} />
                    </span>
                    <span className="mt-1 block text-sm tracking-tight text-balance text-muted-foreground tabular-nums">{i.desc}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </CardContent>
              </CardButton>
            </li>
          ))}
        </ul>
      </Body>

      {checkDone && (
        <BottomBar>
          <Button size="lg" className="w-full" onClick={finishCheck}>
            점검 마치기
          </Button>
        </BottomBar>
      )}
    </>
  )
}
