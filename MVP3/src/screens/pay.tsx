import * as React from "react"
import { CalendarDays, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AppBar, Body } from "@/components/shell"
import { BottomNav } from "@/components/bottom-nav"
import { PeriodSheet } from "@/components/period-sheet"
import { durationMs, easing } from "@/lib/motion"
import { useStore } from "@/store"
import { calcPay, fullDate, hoursText, won, type PayItem, type Period } from "@/data"

// 이번 달 결과로 시작하고, 기간을 바꾸면 모든 금액이 함께 갱신된다
export function PayScreen() {
  const { state, back } = useStore()
  const ref = React.useRef<HTMLElement>(null)
  const resultRef = React.useRef<HTMLDivElement>(null)
  const { period } = state

  // 기간을 바꾸면 총액부터 보이도록 맨 위로. 금액은 즉시 바뀌고, 시트가 내려간 뒤에 보이도록 Fade는 그만큼 기다린다
  const shown = React.useRef(period)
  React.useLayoutEffect(() => {
    const prev = shown.current
    if (prev === period) return
    shown.current = period
    ref.current?.scrollTo({ top: 0 })
    if (+prev.from === +period.from && +prev.to === +period.to) return
    resultRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: durationMs("status"),
      delay: durationMs("normal"),
      easing: `cubic-bezier(${easing("standard")})`,
      fill: "backwards",
    })
  }, [period])

  return (
    <>
      <AppBar title="예상 급여" onBack={back} />
      <Body ref={ref} className="bg-neutral-50 pt-4">
        <PeriodCard period={period} />
        <div ref={resultRef}>
          <Result period={period} />
        </div>
      </Body>
      <BottomNav active="급여" />
      <PeriodSheet />
    </>
  )
}

function PeriodCard({ period }: { period: Period }) {
  const { setSheet } = useStore()
  return (
    <Card className="py-3">
      <CardContent className="flex items-center justify-between gap-2 pr-3">
        <div>
          <p className="text-xs text-muted-foreground">급여 산정 기간</p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
            {fullDate(period.from)} ~ {fullDate(period.to)}
          </p>
        </div>
        <Button variant="outline" className="h-11" onClick={() => setSheet(true)}>
          <CalendarDays /> 기간 변경
        </Button>
      </CardContent>
    </Card>
  )
}

function Result({ period }: { period: Period }) {
  const result = React.useMemo(() => calcPay(period.from, period.to), [period])
  const [base, ...extras] = result.items
  return (
    <div className="mt-4 space-y-4">
      <Card>
        <CardContent>
          <div aria-live="polite">
            <p className="text-sm text-muted-foreground">총 예상 급여 (세전)</p>
            <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{won(result.total)}</p>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2">
            {[
              ["총 근무일수", `${result.days}일`],
              ["총 근무시간", hoursText(result.minutes)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-muted px-4 py-3">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {result.days === 0 && <p className="mt-3 text-sm text-muted-foreground">선택한 기간에 근무 기록이 없어요.</p>}
        </CardContent>
      </Card>

      <Group title="기본급" items={[base]} />
      <Group title="추가 수당" total={result.extraTotal} items={extras} />

      <div className="space-y-1 px-1 text-xs leading-relaxed text-muted-foreground">
        <p>등록된 근로조건과 근무 기록을 기반으로 계산한 결과예요.</p>
        <p>세금과 보험료를 빼기 전 금액이라 실제 입금액과 다를 수 있어요.</p>
      </div>
    </div>
  )
}

function Group({ title, total, items }: { title: string; total?: number; items: PayItem[] }) {
  const { openDetail } = useStore()
  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between px-1">
        <h2 className="text-sm font-semibold">{title}</h2>
        {total !== undefined && <span className="text-sm text-muted-foreground tabular-nums">합계 {won(total)}</span>}
      </div>
      <Card className="gap-0 divide-y overflow-hidden py-0">
        {items.map((i) => {
          const applied = i.minutes > 0
          return (
            <button
              key={i.key}
              onClick={() => openDetail(i.key)}
              className="flex min-h-16 w-full items-center gap-2 py-3 pr-3 pl-5 text-left transition-colors duration-fast ease-standard outline-none hover:bg-accent active:bg-accent focus-visible:bg-accent"
            >
              <span className="flex-1">
                <span className="block text-[15px] font-medium">{i.name}</span>
                <span className="text-xs text-muted-foreground">{applied ? i.summary : "미적용"}</span>
              </span>
              <span className={`tabular-nums ${applied ? "font-semibold" : "text-muted-foreground"}`}>{won(i.amount)}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
              <span className="sr-only">산정 근거 보기</span>
            </button>
          )
        })}
      </Card>
    </section>
  )
}
