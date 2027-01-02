import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

// 카드 전체를 눌러 이동하는 카드. 화면 전환 중(inert)에 바뀌는 상태 색은 전환이 끝난 뒤에 보이도록 기다린다
export function CardButton({ onClick, className, children }: { onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card className={cn("transition-colors duration-fast ease-standard inert:duration-status inert:delay-(--transition-duration-normal) group-active:bg-accent", className)}>{children}</Card>
    </button>
  )
}
