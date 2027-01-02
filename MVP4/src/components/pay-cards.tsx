import { AlertCircle, CheckCircle2, ChevronRight, ClipboardCheck, Wallet, type LucideIcon } from "lucide-react"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CardButton } from "@/components/card-button"
import { StatusFade } from "@/components/status-fade"
import { useStore } from "@/store"
import { PERIOD, calcPay, checkProgress, won } from "@/data"

// 홈과 급여 탭이 함께 쓰는 카드. 이동할 화면은 같고, 사전점검 상태는 홈 카드에만 표시한다.

function LinkHeader({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <CardHeader className="flex-row items-center justify-between">
      <CardTitle className="flex items-center gap-2 text-base">
        <Icon className="size-4" /> {title}
      </CardTitle>
      <ChevronRight className="size-4 text-muted-foreground" />
    </CardHeader>
  )
}

export function PayCard() {
  const { state, openPay } = useStore()
  const total = won(calcPay(state.records).total)
  return (
    <CardButton onClick={openPay}>
      <LinkHeader icon={Wallet} title={`${PERIOD.from.getMonth() + 1}월 예상 급여`} />
      <CardContent>
        <p className="text-3xl font-bold tracking-tight tabular-nums">
          <StatusFade id={total}>{total}</StatusFade>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">등록된 근무 기록을 기준으로 계산했어요.</p>
      </CardContent>
    </CardButton>
  )
}

// 상태에 따라 보조 문구와 아이콘만 바뀐다. 확인할 날짜나 시간은 카드에서 알려주지 않는다
function CheckStatusText() {
  const { state, checklist } = useStore()
  const progress = checkProgress(checklist, state.finished)
  const need = checklist.filter((i) => i.status === "need").length
  return <StatusFade id={`${progress}-${need}`}>{checkStatusText(progress, need)}</StatusFade>
}

function checkStatusText(progress: ReturnType<typeof checkProgress>, need: number) {
  if (progress === "need")
    return (
      <p className="flex items-center gap-1 text-sm text-attention-foreground">
        <AlertCircle className="size-4 shrink-0" />
        확인이 필요한 항목이 {need}개 있어요.
      </p>
    )
  if (progress === "done")
    return (
      <p className="flex items-center gap-1 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 shrink-0" />
        {PERIOD.from.getMonth() + 1}월 급여 사전점검을 완료했어요.
      </p>
    )
  return <CheckIntro />
}

const CheckIntro = () => <p className="text-sm text-muted-foreground">근로조건과 근무 기록을 점검해요.</p>

export function CheckCard({ showStatus }: { showStatus?: boolean }) {
  const { state, checklist, openCheck } = useStore()
  // 확인이 필요할 때만 테두리를 안내 문구와 같은 색으로 표시한다
  const need = showStatus && checkProgress(checklist, state.finished) === "need"
  return (
    <CardButton onClick={openCheck} className={need ? "border-attention-foreground" : undefined}>
      <LinkHeader icon={ClipboardCheck} title="급여 사전점검" />
      <CardContent>
        {showStatus ? <CheckStatusText /> : <CheckIntro />}
      </CardContent>
    </CardButton>
  )
}
