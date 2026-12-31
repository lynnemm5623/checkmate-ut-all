import { AppBar, Body, BottomBar } from "@/components/shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useStore } from "@/store"
import { calcPay, fullDate, won } from "@/data"

// 모든 급여 항목이 같은 구조를 쓴다: 금액 → 계산 방식 → 반영된 조건 → 근무 기록
export function DetailScreen() {
  const { state, back } = useStore()
  const { from, to } = state.period
  const item = calcPay(from, to).items.find((i) => i.key === state.item)!
  const applied = item.minutes > 0

  return (
    <>
      <AppBar title={item.name} onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground tabular-nums">
              {fullDate(from)} ~ {fullDate(to)}
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{won(item.amount)}</p>
            {!applied && <p className="mt-2 text-sm text-muted-foreground">미적용 · {item.emptyReason}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="text-base font-semibold">계산 방식</h2>
            {applied && (
              <div className="mt-3 rounded-lg bg-muted p-4 tabular-nums">
                <p className="text-sm">{item.formula}</p>
                <p className="mt-1 font-semibold">= {won(item.amount)}</p>
              </div>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.basis}</p>
            <Separator className="my-4" />
            <h2 className="text-base font-semibold">적용된 근로조건과 근무시간</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              {item.conditions.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold">{item.recordTitle}</h2>
              {applied && <span className="text-sm text-muted-foreground">{item.records.length}건</span>}
            </div>
            {applied ? (
              <ul className="mt-1 divide-y">
                {item.records.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm last:pb-0">
                    <span>
                      <span className="block font-medium">{r.title}</span>
                      <span className="text-muted-foreground tabular-nums">{r.sub}</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">{r.value}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">반영된 기록이 없어요.</p>
            )}
          </CardContent>
        </Card>
      </Body>
      <BottomBar>
        <Button size="lg" variant="outline" className="w-full" onClick={back}>
          예상 급여로 돌아가기
        </Button>
      </BottomBar>
    </>
  )
}
