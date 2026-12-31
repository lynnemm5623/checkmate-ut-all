import { Body, AppBar } from "@/components/shell"
import { BottomNav } from "@/components/bottom-nav"
import { CheckCard, PayCard } from "@/components/pay-cards"
import { PERIOD, PERIOD_TEXT } from "@/data"

// 하단 급여 탭
export function SalaryScreen() {
  return (
    <>
      <AppBar title="급여" />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <h2 className="text-xl leading-snug font-bold">
            {PERIOD.from.getFullYear()}년 {PERIOD.from.getMonth() + 1}월
          </h2>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">급여 산정 기간 {PERIOD_TEXT}</p>
        </div>
        <PayCard />
        <CheckCard />
      </Body>
      <BottomNav active="급여" />
    </>
  )
}
