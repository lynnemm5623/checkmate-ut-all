import { AlertCircle } from "lucide-react"
import { TimeButton } from "@/components/time-sheet"
import { cn } from "@/lib/utils"
import type { Shift } from "@/data"

// 시작·종료 시각 + 자정 넘김 체크. 요일별 카드와 일괄 적용 시트에서 함께 쓴다
export function ShiftFields({
  target,
  shift,
  onChange,
  error,
}: {
  target: string
  shift: Shift
  onChange: (patch: Partial<Shift>) => void
  error: string | null
}) {
  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <TimeButton label="시작 시각" target={target} value={shift.start} invalid={!!error && (!shift.start || !!shift.end)} onChange={(start) => onChange({ start })} />
        <span className="pb-3 text-muted-foreground">~</span>
        <TimeButton label="종료 시각" target={target} value={shift.end} invalid={!!error && (!shift.end || !!shift.start)} onChange={(end) => onChange({ end })} />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 flex gap-1 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <span className="relative flex size-4">
          <input
            type="checkbox"
            className="size-4 accent-neutral-900"
            checked={shift.overnight}
            onChange={(e) => onChange({ overnight: e.target.checked })}
          />
          {/* 체크 표시 Fade: 기본 체크박스 모양을 유지하려고 빈 체크박스를 덮었다가 걷어낸다 (장식용) */}
          <input
            type="checkbox"
            checked={false}
            readOnly
            aria-hidden
            tabIndex={-1}
            className={cn("pointer-events-none absolute inset-0 size-4 transition-opacity duration-fast ease-standard", shift.overnight && "opacity-0")}
          />
        </span>
        다음 날까지 근무
      </label>
    </div>
  )
}
