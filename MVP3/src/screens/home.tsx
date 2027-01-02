import { CalendarDays, ChevronRight, ClipboardCheck, Clock, Wallet } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Body } from "@/components/shell"
import { BottomNav } from "@/components/bottom-nav"
import { useStore } from "@/store"
import { DEFAULT_PERIOD, REGULAR_DAYS, TODAY, WEEK_MIN, WORKPLACE, calcPay, dateText, hoursText, nextShift, plannedShift, won } from "@/data"

// 공통 홈 순서: 오늘의 근무(+ 근무 일정) → 예상 급여 → 급여 사전점검. 이동할 수 있는 카드에만 화살표를 표시한다.
export function HomeScreen() {
  const { openPay } = useStore()
  const today = plannedShift(TODAY)
  const next = nextShift()
  const pay = calcPay(DEFAULT_PERIOD.from, DEFAULT_PERIOD.to)

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between px-5">
        <span className="text-xl font-extrabold tracking-tight">CHECKMATE</span>
        <span className="text-xs text-muted-foreground">
          {WORKPLACE.name} · 시급 {won(WORKPLACE.wage)}
        </span>
      </header>
      <Body className="space-y-4 bg-neutral-50 pt-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="size-4" /> 오늘의 근무
            </CardTitle>
            <span className="text-sm text-muted-foreground">{dateText(TODAY)}</span>
          </CardHeader>
          <CardContent>
            {today ? (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-xl font-bold tabular-nums">{today}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{WORKPLACE.name}</p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                오늘은 근무가 없는 날이에요.
                <p className="mt-1 tabular-nums">
                  다음 근무 {dateText(next.date)} {next.time}
                </p>
              </div>
            )}
          </CardContent>
          <div className="px-5">
            <Separator />
          </div>
          {/* 근무 관리 화면이 없으므로 화살표와 터치 동작을 두지 않는다 */}
          <section className="px-5">
            <h3 className="flex items-center gap-2 text-sm leading-none font-medium">
              <CalendarDays className="size-4" /> 근무 일정
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              매주 {REGULAR_DAYS.join(" · ")}
              <br />주 {hoursText(WEEK_MIN)} (휴게시간 제외)
            </p>
          </section>
        </Card>

        <button
          onClick={() => openPay()}
          className="block w-full rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>div]:transition-colors [&>div]:duration-fast [&>div]:ease-standard [&>div]:active:bg-accent"
        >
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Wallet className="size-4" /> {DEFAULT_PERIOD.from.getMonth() + 1}월 예상 급여
              </CardTitle>
              <ChevronRight className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold tracking-tight tabular-nums">{won(pay.total)}</p>
              <p className="mt-1 text-sm text-muted-foreground">등록된 근무 기록을 기준으로 계산했어요.</p>
            </CardContent>
          </Card>
        </button>

        {/* 이번 UT 범위가 아니라 상세 화면이 없으므로 화살표와 터치 동작을 두지 않는다 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardCheck className="size-4" /> 급여 사전점검
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">근로조건과 근무 기록을 점검해요.</p>
          </CardContent>
        </Card>
      </Body>
      <BottomNav active="홈" />
    </>
  )
}
