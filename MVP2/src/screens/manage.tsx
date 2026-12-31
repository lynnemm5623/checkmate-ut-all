import { CalendarClock, Repeat } from "lucide-react"
import { AppBar, Body } from "@/components/shell"
import { OptionCard } from "@/components/option-card"
import { useStore } from "@/store"

export function ManageScreen() {
  const { back, go } = useStore()
  return (
    <>
      <AppBar title="근무 일정 관리" onBack={back} />
      <Body className="pt-4">
        <h2 className="text-2xl leading-snug font-bold">
          어떤 일정을
          <br />
          관리할까요?
        </h2>
        <div className="mt-6 space-y-3">
          <OptionCard icon={Repeat} title="정기 근무일정" desc="매주 반복되는 근무" onClick={() => go("regular")} />
          <OptionCard
            icon={CalendarClock}
            title="일시적 근무일정"
            desc="특정 날짜의 대타, 휴무 등"
            onClick={() => go("calendar")}
          />
        </div>
      </Body>
    </>
  )
}
