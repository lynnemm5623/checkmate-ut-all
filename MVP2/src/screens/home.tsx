import { CalendarDays, ChevronRight, ClipboardCheck, Clock, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Body } from "@/components/shell"
import { BottomNav } from "@/components/bottom-nav"
import { useStore } from "@/store"
import { HAS_WORK_RECORDS, TODAY, WORKPLACE, dateText, formatShift, hoursText, monthSummary, shiftOn, weekMinutes, won, type Schedule } from "@/data"

// 오늘 이후 가장 가까운 근무. 매주 반복되므로 7일 안에 찾는다
function nextShift(s: Schedule) {
  for (let i = 1; i <= 7; i++) {
    const date = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i)
    const shift = shiftOn(s, date)
    if (shift) return { date, shift }
  }
  return null
}

export function HomeScreen() {
  const { state, go } = useStore()
  const saved = state.saved
  const today = shiftOn(saved, TODAY)
  const next = saved && !today ? nextShift(saved) : null
  const month = saved && monthSummary(saved)

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between px-5">
        <span className="text-xl font-extrabold tracking-tight">CHECKMATE</span>
        <span className="text-xs text-muted-foreground">
          {WORKPLACE.name} · 시급 {won(WORKPLACE.wage)}
        </span>
      </header>
      <Body className="space-y-4 bg-neutral-50 pt-2">
        {/* 오늘의 근무 + 근무 일정. 미등록이면 안내가 겹치지 않게 근무 일정 영역 대신 등록 버튼을 둔다 */}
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
                <p className="text-xl font-bold tabular-nums">{formatShift(today)}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{WORKPLACE.name}</p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                {saved ? "오늘은 근무가 없는 날이에요." : "등록된 근무 일정이 없어요."}
                {next && (
                  <p className="mt-1 tabular-nums">
                    다음 근무 {dateText(next.date)} {formatShift(next.shift)}
                  </p>
                )}
              </div>
            )}
            {!saved && (
              <Button size="lg" className="mt-4 w-full" onClick={() => go("manage")}>
                근무일정 등록하기
              </Button>
            )}
          </CardContent>
          {saved && (
            <>
              <div className="px-5">
                <Separator />
              </div>
              {/* 누르는 영역이 구분선 아래부터 카드 끝까지 차도록 카드 간격만큼 넓힌다 */}
              <section className="relative -mt-4 -mb-5 rounded-b-xl px-5 pt-4 pb-5 transition-colors duration-fast ease-standard hover:bg-muted active:bg-muted">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm leading-none font-medium">
                    <CalendarDays className="size-4" /> 근무 일정
                  </h3>
                  <button
                    type="button"
                    aria-label="근무 일정 관리"
                    onClick={() => go("manage")}
                    className="outline-none after:absolute after:inset-0 after:rounded-b-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  매주 {saved.days.join(" · ")}
                  <br />주 {hoursText(weekMinutes(saved))} (휴게시간 제외 전)
                </p>
              </section>
            </>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wallet className="size-4" /> {TODAY.getMonth() + 1}월 예상 급여
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold tracking-tight ${month ? "" : "text-muted-foreground"}`}>{month ? won(month.pay) : "- 원"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {month ? `근무 ${month.count}일 · ${hoursText(month.minutes)} 기준 (휴게시간 제외 전)` : "근무 일정을 등록하면 표시돼요."}
            </p>
          </CardContent>
        </Card>

        {/* 근무일정 등록 여부와 관계없이 표시. 상세 화면은 MVP2 범위 밖이라 화살표와 터치 이동을 두지 않는다 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardCheck className="size-4" /> 급여 사전점검
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {HAS_WORK_RECORDS ? "근로조건과 근무 기록을 점검해요." : "등록된 근로조건을 점검해요."}
            </p>
          </CardContent>
        </Card>
      </Body>
      <BottomNav active="홈" />
    </>
  )
}
