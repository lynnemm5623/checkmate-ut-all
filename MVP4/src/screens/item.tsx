import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/store"
import { cn } from "@/lib/utils"
import { dateText, shiftText, timeDiffs, type CheckItem, type Shift, type WorkRecord } from "@/data"

export function ItemScreen() {
  const { state, checklist } = useStore()
  const item = checklist.find((i) => i.id === state.item)!
  return item.record ? <RecordDetail item={item} record={item.record} /> : <BasisDetail item={item} />
}

function Rows({ rows }: { rows: CheckItem["rows"] }) {
  return (
    <dl className="mt-3 space-y-2.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="shrink-0 text-muted-foreground">{k}</dt>
          <dd className="text-right font-medium tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

// 확인 근거만 보여주는 읽기 전용 상세
function BasisDetail({ item }: { item: CheckItem }) {
  const { back } = useStore()
  return (
    <>
      <AppBar title={`${item.title} 확인`} onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <StatusBadge status={item.status} />
          <h2 className="mt-2 text-xl leading-snug font-bold">{item.desc}</h2>
        </div>
        <Card>
          <CardContent>
            <h3 className="text-base font-semibold">확인한 내용</h3>
            <Rows rows={item.rows} />
          </CardContent>
        </Card>
      </Body>
    </>
  )
}

// base 비교 기준(예정) / attention 확인이 필요한 감지 시간 / plain 확인을 마친 뒤의 감지 시간 / final 확정한 시간
const BOX = {
  base: { box: "border-transparent bg-muted", label: "text-muted-foreground", time: "text-xl font-semibold text-neutral-600" },
  attention: { box: "border-attention/40 bg-attention-soft", label: "text-attention-foreground", time: "text-xl font-bold text-attention-foreground" },
  plain: { box: "", label: "text-muted-foreground", time: "text-xl font-semibold text-neutral-600" },
  final: { box: "border-foreground", label: "text-muted-foreground", time: "text-xl font-bold" },
}

function TimeBox({ label, shift, tone, note }: { label: string; shift: Shift; tone: keyof typeof BOX; note?: string }) {
  const style = BOX[tone]
  return (
    <div className={cn("rounded-lg border px-4 py-3", style.box)}>
      <dt className={cn("text-xs", style.label)}>{label}</dt>
      <dd className={cn("mt-0.5 tabular-nums", style.time)}>{shiftText(shift)}</dd>
      {note && <dd className="mt-2.5 border-t border-attention/40 pt-2.5 text-sm text-attention-foreground">{note}</dd>}
    </div>
  )
}

// 예정 근무시간과 자동 감지된 출퇴근시간을 비교하는 상세
function RecordDetail({ item, record }: { item: CheckItem; record: WorkRecord }) {
  const { back, openEdit } = useStore()
  const need = item.status === "need"
  const diffs = need && record.detected ? timeDiffs(record.planned, record.detected) : []

  return (
    <>
      <AppBar title="실제 근무 기록 확인" onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <StatusBadge status={item.status} />
          <h2 className="mt-2 text-xl leading-snug font-bold">{need ? "예정과 다른 출퇴근 기록이 있어요." : "실제 근무시간이 확정됐어요"}</h2>
          {need && <p className="mt-1 text-sm text-muted-foreground">실제로 일한 시간과 같은지 확인해 주세요.</p>}
        </div>

        <Card>
          <CardContent>
            <h3 className="text-sm text-muted-foreground">{dateText(record.date)}</h3>
            <dl className="mt-3 space-y-2">
              <TimeBox label="예정 근무시간" shift={record.planned} tone="base" />
              {record.detected && (
                <TimeBox label="자동 감지된 출퇴근시간" shift={record.detected} tone={need ? "attention" : "plain"} note={diffs.join(" · ")} />
              )}
              {!need && <TimeBox label="확정한 실제 근무시간" shift={record} tone="final" />}
            </dl>
          </CardContent>
        </Card>
      </Body>

      <BottomBar>
        {need ? (
          <Button size="lg" className="w-full" onClick={openEdit}>
            근무시간 확인하기
          </Button>
        ) : (
          <Button size="lg" variant="outline" className="w-full" onClick={openEdit}>
            수정하기
          </Button>
        )}
      </BottomBar>
    </>
  )
}
