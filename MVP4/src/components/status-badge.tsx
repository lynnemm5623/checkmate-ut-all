import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { StatusFade } from "@/components/status-fade"
import type { CheckStatus } from "@/data"

// 확인 필요는 포인트 컬러, 사용자가 직접 처리한 확인 완료는 성공 컬러와 체크 아이콘, 이상 없음은 중립색
export function StatusBadge({ status }: { status: CheckStatus }) {
  return <StatusFade id={status}>{badge(status)}</StatusFade>
}

function badge(status: CheckStatus) {
  if (status === "need") return <Badge variant="attention">확인 필요</Badge>
  if (status === "clear") return <Badge variant="secondary">이상 없음</Badge>
  return (
    <Badge variant="success">
      <Check /> 확인 완료
    </Badge>
  )
}
