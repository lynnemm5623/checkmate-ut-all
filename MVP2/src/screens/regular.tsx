import { Paperclip, PencilLine } from "lucide-react"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { Button } from "@/components/ui/button"
import { OptionCard } from "@/components/option-card"
import { ScheduleSummary } from "@/components/schedule-summary"
import { useStore } from "@/store"

// 등록 전: 등록 방식 선택 / 등록 후: 등록된 근무일정 조회와 수정
export function RegularScreen() {
  const { state, back, go, toast, editSaved } = useStore()
  if (state.saved)
    return (
      <>
        <AppBar title="정기 근무일정 관리" onBack={back} />
        <Body className="pt-4">
          <ScheduleSummary schedule={state.saved} />
        </Body>
        <BottomBar>
          <Button size="lg" className="w-full" onClick={editSaved}>
            근무일정 수정하기
          </Button>
        </BottomBar>
      </>
    )
  return (
    <>
      <AppBar title="정기 근무일정 등록" onBack={back} />
      <Body className="pt-4">
        <h2 className="text-2xl leading-snug font-bold">
          어떻게 등록할까요?
        </h2>
        <div className="mt-6 space-y-3">
          <OptionCard icon={PencilLine} title="직접 입력하기" desc="근무 요일과 시간 직접 설정" onClick={() => go("setup")} />
          <OptionCard
            icon={Paperclip}
            title="근무표 첨부하기"
            desc="사진·파일에서 일정 자동 추출"
            onClick={() => toast("지금은 사용할 수 없는 기능이에요.")}
          />
        </div>
      </Body>
    </>
  )
}
