import { formatShift, hoursText, shiftOf, weekMinutes, type Schedule } from "@/data"

// 등록된 근무일정 요약 (완료 화면, 등록 후 관리 화면)
export function ScheduleSummary({ schedule }: { schedule: Schedule }) {
  return (
    <section className="rounded-xl border p-4">
      <h3 className="text-sm font-semibold">등록된 정기 근무일정</h3>
      <dl className="mt-3 space-y-2.5 text-sm">
        {schedule.days.map((d) => (
          <div key={d} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">매주 {d}요일</dt>
            <dd className="text-right font-medium tabular-nums">{formatShift(shiftOf(schedule, d))}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t pt-2.5">
          <dt className="text-muted-foreground">주간 근무시간</dt>
          <dd className="font-medium">{hoursText(weekMinutes(schedule))}</dd>
        </div>
      </dl>
    </section>
  )
}
