import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

// 카드 전체를 눌러 이동하는 카드
export function CardButton({ onClick, className, children }: { onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card className={cn("transition-colors group-active:bg-accent", className)}>{children}</Card>
    </button>
  )
}
