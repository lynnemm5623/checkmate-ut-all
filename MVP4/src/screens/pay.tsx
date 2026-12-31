import { Card, CardContent } from "@/components/ui/card"
import { AppBar, Body } from "@/components/shell"
import { BottomNav } from "@/components/bottom-nav"
import { useStore } from "@/store"
import { PERIOD, PERIOD_TEXT, calcPay, hoursText, shortDate, won } from "@/data"

export function PayScreen() {
  const { state, back } = useStore()
  const pay = calcPay(state.records)
  return (
    <>
      <AppBar title="예상 급여" onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground tabular-nums">{PERIOD_TEXT}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{won(pay.total)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{shortDate(PERIOD.payday)} 지급 예정 · 세전</p>
            <dl className="mt-4 grid grid-cols-2 gap-2">
              {[
                ["총 근무일수", `${pay.days}일`],
                ["총 근무시간", hoursText(pay.minutes)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-muted px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </Body>
      <BottomNav active="급여" />
    </>
  )
}
