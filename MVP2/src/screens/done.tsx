import { CalendarDays, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Body, BottomBar } from "@/components/shell"
import { ScheduleSummary } from "@/components/schedule-summary"
import { useStore } from "@/store"

export function DoneScreen() {
  const { state, reset } = useStore()
  const verb = state.updated ? "수정" : "등록"
  return (
    <>
      <div className="h-14 shrink-0" />
      <Body className="pt-4">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground animate-in fade-in-0 zoom-in-85 fill-mode-backwards duration-slow ease-enter [--tw-animation-delay:var(--transition-duration-normal)]">
            <Check className="size-8" strokeWidth={3} />
          </span>
          <h2 className="mt-5 text-2xl font-bold">정기 근무일정 {verb} 완료</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">정기 근무일정이 {verb}됐어요.</p>
        </div>
        <div className="mt-8">{state.saved && <ScheduleSummary schedule={state.saved} />}</div>
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-muted p-4 text-sm leading-relaxed">
          <CalendarDays className="mt-0.5 size-4 shrink-0" />
          <p>매주 반복되는 근무일정이 근무 캘린더에 반영돼요.</p>
        </div>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={() => reset(["home", "calendar"], "push")}>
          근무일정 확인하기
        </Button>
        <Button size="lg" variant="outline" className="mt-2 w-full" onClick={() => reset(["home"])}>
          홈으로 돌아가기
        </Button>
      </BottomBar>
    </>
  )
}
