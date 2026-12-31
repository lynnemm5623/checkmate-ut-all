// 더미 근로조건·근무 기록, 예상 급여 계산, 점검 항목 생성 규칙. 화면의 모든 값은 근무 기록에서 계산한다.

export type Day = "월" | "화" | "수" | "목" | "금" | "토" | "일"
export const WEEKDAYS: Day[] = ["월", "화", "수", "목", "금", "토", "일"]

export interface Shift {
  start: string // "HH:mm", 미입력은 ""
  end: string
  overnight: boolean // 자정을 넘겨 다음 날 끝나는 근무
}

// scheduled 근무 예정: 아직 끝나지 않은 근무
// auto 자동 반영: 예외가 감지되지 않아 확인 없이 예상 급여에 반영
// need 확인 필요: 예정 시간과 감지된 출퇴근시간이 달라 사용자 확인이 필요
// confirmed 사용자 확정: 사용자가 실제 근무시간을 확인하고 저장
export type RecordStatus = "scheduled" | "auto" | "need" | "confirmed"
export type TimeChoice = "planned" | "detected" | "manual"

// start·end는 급여에 반영되는 근무시간. 확인 필요 기록은 정해지지 않아 비어 있다
export interface WorkRecord extends Shift {
  key: string // "2026-12-31"
  date: Date
  breakMin: number | null // 미등록은 null
  status: RecordStatus
  planned: Shift // 해당 날짜에 최종 등록된 예정 근무시간
  detected: Shift | null // 위치 기반으로 감지된 출퇴근시간. 기능을 쓰지 않으면 null
  choice?: TimeChoice // 사용자가 앱에서 확정할 때 고른 방법
}

// 참가자마다 같은 화면을 보도록 앱 속 오늘을 2027년 1월 7일(목)로 고정. 12월 급여 지급 3일 전
export const TODAY = new Date(2027, 0, 7)
export const PERIOD = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 31), payday: new Date(2027, 0, 10) }
export const WORKPLACE = { name: "카페 소소한하루", wage: 11000, minWage: 10320, breakMin: 30 }

const REGULAR: Partial<Record<Day, [string, string]>> = {
  월: ["15:00", "20:00"],
  화: ["15:00", "20:00"],
  목: ["16:00", "21:00"],
  토: ["12:00", "17:00"],
}
export const REGULAR_DAYS = WEEKDAYS.filter((d) => REGULAR[d])

// 정기 근무표와 별개로 날짜별로 최종 등록된 예정 근무시간. 12월 16일은 사용자가 이미 확정한 추가 근무다
const SCHEDULE: Record<string, [string, string]> = { "2026-12-16": ["15:00", "20:00"] }
const CONFIRMED = new Set(["2026-12-16"])
// 위치 기반 출퇴근 더미 데이터. 없는 날은 예정 시간과 같게 감지된 것으로 본다
const DETECTED: Record<string, [string, string]> = { "2026-12-31": ["15:00", "22:00"] }
// 출근이나 퇴근이 예정과 이만큼(분) 이상 다르면 확인을 요청한다
const DIFF_MIN = 10

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const dayOf = (d: Date): Day => WEEKDAYS[(d.getDay() + 6) % 7]
const pad = (n: number) => String(n).padStart(2, "0")
const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

export const hoursText = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return !m ? `${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`
}
const toShift = ([start, end]: [string, string]): Shift => ({ start, end, overnight: toMin(end) < toMin(start) })
const endMin = (s: Shift) => toMin(s.end) + (s.overnight ? 24 * 60 : 0)

// 예정 시간과 감지된 시간의 유의미한 차이. 출퇴근 시각만 비교한다
export function timeDiffs(planned: Shift, detected: Shift): string[] {
  const line = (diff: number, what: string) =>
    Math.abs(diff) >= DIFF_MIN ? [`${hoursText(Math.abs(diff))} ${diff < 0 ? "일찍" : "늦게"} ${what}`] : []
  return [...line(toMin(detected.start) - toMin(planned.start), "출근"), ...line(endMin(detected) - endMin(planned), "퇴근")]
}

function buildRecords(): WorkRecord[] {
  const list: WorkRecord[] = []
  // 12월 첫 주의 주휴수당 판단을 위해 그 주 월요일(11월 30일)부터 만든다
  for (let d = new Date(2026, 10, 30); d <= TODAY; d = addDays(d, 1)) {
    const key = dateKey(d)
    const time = SCHEDULE[key] ?? REGULAR[dayOf(d)]
    if (!time) continue
    const planned = toShift(time)
    const base = { key, date: d, breakMin: WORKPLACE.breakMin, planned }
    if (d >= TODAY) {
      list.push({ ...base, ...planned, status: "scheduled", detected: null })
      continue
    }
    const detected = toShift(DETECTED[key] ?? time)
    const status = CONFIRMED.has(key) ? "confirmed" : timeDiffs(planned, detected).length ? "need" : "auto"
    list.push({ ...base, ...(status === "need" ? { start: "", end: "", overnight: false } : planned), status, detected })
  }
  return list
}
export const INITIAL_RECORDS = buildRecords()

// ── 근무시간 ───────────────────────────────────────────────

export function validateShift(s: Shift): string | null {
  if (!s.start && !s.end) return "시작 시각과 종료 시각을 입력해 주세요."
  if (!s.start) return "시작 시각을 입력해 주세요."
  if (!s.end) return "종료 시각을 입력해 주세요."
  if (s.start === s.end) return "시작 시각과 종료 시각이 같아요."
  const before = toMin(s.end) < toMin(s.start)
  if (before && !s.overnight) return "종료 시각이 시작 시각보다 빨라요. 자정을 넘는 근무라면 아래에서 체크해 주세요."
  if (!before && s.overnight) return "종료 시각이 시작 시각보다 늦어요. 자정을 넘지 않는 근무라면 체크를 해제해 주세요."
  return null
}

// 휴게시간을 뺀 근무시간(분). 입력이 덜 됐거나 잘못됐으면 0
export const paidMinutes = (s: Shift, breakMin: number | null) =>
  validateShift(s) ? 0 : Math.max(0, endMin(s) - toMin(s.start) - (breakMin ?? 0))

export function validateRecord(s: Shift, breakMin: number | null) {
  return validateShift(s) ?? (paidMinutes(s, breakMin) === 0 ? `근무시간이 휴게시간 ${breakMin}분보다 길어야 해요.` : null)
}

const plannedMinutes = (d: Date) => {
  const s = REGULAR[dayOf(d)]
  return s ? toMin(s[1]) - toMin(s[0]) - WORKPLACE.breakMin : 0
}
export const WEEK_MIN = WEEKDAYS.reduce((n, _, i) => n + plannedMinutes(addDays(new Date(2026, 11, 7), i)), 0)
// 급여에 반영되는 기록: 자동 반영 + 사용자 확정
const isReflected = (r: WorkRecord) => r.status === "auto" || r.status === "confirmed"
const inPeriod = (r: WorkRecord) => r.date >= PERIOD.from && r.date <= PERIOD.to

export function plannedTimes(d: Date): Shift | null {
  const s = REGULAR[dayOf(d)]
  return s ? { start: s[0], end: s[1], overnight: false } : null
}
export const sameShift = (a: Shift, b: Shift) => a.start === b.start && a.end === b.end && a.overnight === b.overnight
// 직접 입력의 처음 값. 감지된 시간이 없으면 예정 시간에서 시작하며, 불러오기만 해서는 기록이 바뀌지 않는다
export const manualBase = (r: WorkRecord): Shift =>
  r.choice === "manual" ? { start: r.start, end: r.end, overnight: r.overnight } : (r.detected ?? r.planned)
export function plannedShift(d: Date) {
  const s = plannedTimes(d)
  return s && `${s.start} ~ ${s.end}`
}
export function nextShift() {
  for (let i = 1; ; i++) {
    const date = addDays(TODAY, i)
    const time = plannedShift(date)
    if (time) return { date, time }
  }
}

// ── 표시 함수 ──────────────────────────────────────────────

export const won = (n: number) => n.toLocaleString("ko-KR") + "원"
export const shortDate = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일`
export const dateText = (d: Date) => `${shortDate(d)} (${dayOf(d)})`
export const fullDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
export const PERIOD_TEXT = `${fullDate(PERIOD.from)} ~ ${fullDate(PERIOD.to)}`
export const shiftText = (s: Shift) => `${s.start || "미등록"} ~ ${s.end ? (s.overnight ? "다음 날 " : "") + s.end : "미등록"}`

// ── 예상 급여 ──────────────────────────────────────────────

// 정기 근무시간을 넘겨 일한 시간(분)
const extraMinutes = (r: WorkRecord) => Math.max(0, paidMinutes(r, r.breakMin) - plannedMinutes(r.date))
// 22시 ~ 다음 날 6시에 일한 시간(분)
const nightMinutes = (r: WorkRecord) => Math.max(0, Math.min(endMin(r), 30 * 60) - Math.max(toMin(r.start), 22 * 60))

export function calcPay(records: WorkRecord[]) {
  // 확인 필요 기록은 근무시간이 정해지지 않아 확정할 때까지 제외한다
  const list = records.filter((r) => inPeriod(r) && isReflected(r))
  const minutes = list.reduce((n, r) => n + paidMinutes(r, r.breakMin), 0)
  const extra = list.reduce((n, r) => n + extraMinutes(r), 0)
  const night = list.reduce((n, r) => n + nightMinutes(r), 0)

  // 주휴일(일요일)이 기간에 있고 그 주 정기 근무일에 모두 출근했으면 반영. 확인 필요 기록은 결근이 아니므로 출근으로 본다
  const attended = new Set(records.map((r) => r.key))
  let weeks = 0
  for (let d = PERIOD.from; d <= PERIOD.to; d = addDays(d, 1)) {
    if (dayOf(d) !== "일") continue
    const week = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6))
    if (WEEK_MIN >= 15 * 60 && week.every((x) => !plannedMinutes(x) || attended.has(dateKey(x)))) weeks++
  }
  const weekly = (weeks * WEEK_MIN * 8) / 40

  const paid = minutes - extra + extra * 1.5 + night * 0.5 + weekly
  return { total: Math.round((paid * WORKPLACE.wage) / 60), days: list.length, minutes }
}

// ── 급여 사전점검 ──────────────────────────────────────────

export type CheckId = "workday" | "attendance" | "break" | "conditions" | "extra" | "allowance"

// clear 이상 없음: 자동 분석에서 해당 기준의 특이사항이 없음
// need 확인 필요: 누락·이상 기록이 있어 사용자의 확인이나 수정이 필요함
// done 확인 완료: 사용자가 직접 확인하거나 수정해 점검을 마침
export type CheckStatus = "clear" | "need" | "done"

export interface CheckItem {
  id: CheckId
  title: string
  desc: string
  status: CheckStatus
  rows: [string, string][] // 상세 화면에 보이는 확인 근거
  record?: WorkRecord // 수정할 수 있는 근무 기록
}

// 근로조건과 근무 기록에 해당하는 항목만 만든다. 기록이 바뀔 때마다 다시 실행해 상태를 갱신한다.
export function buildChecklist(records: WorkRecord[]): CheckItem[] {
  const list = records.filter(inPeriod)
  const items: CheckItem[] = []

  const keys = new Set(list.map((r) => r.key))
  const absent: Date[] = []
  for (let d = PERIOD.from; d <= PERIOD.to; d = addDays(d, 1)) if (plannedMinutes(d) && !keys.has(dateKey(d))) absent.push(d)
  if (absent.length)
    items.push({
      id: "workday",
      title: "근무일",
      desc: `근무 기록이 없는 날이 ${absent.length}일 있어요.`,
      status: "need",
      rows: absent.map((d) => [dateText(d), "기록 없음"]),
    })

  // 여기서 확정한 기록은 해결된 뒤에도 목록에 남겨 결과를 확인할 수 있게 한다
  const time = list.find((r) => r.status === "need") ?? list.find((r) => r.choice)
  if (time) {
    const need = time.status === "need"
    items.push({
      id: "attendance",
      title: "실제 근무 기록",
      desc: need
        ? `${shortDate(time.date)}에 확인하지 않은 출퇴근 기록이 있어요.`
        : `${shortDate(time.date)} ${shiftText(time)}`,
      status: need ? "need" : "done",
      rows: [],
      record: time,
    })
  }

  const noBreak = list.filter((r) => r.breakMin === null)
  if (noBreak.length)
    items.push({
      id: "break",
      title: "휴게시간",
      desc: `휴게시간이 없는 기록이 ${noBreak.length}건 있어요.`,
      status: "need",
      rows: noBreak.map((r) => [dateText(r.date), "미등록"]),
    })

  const wageOk = WORKPLACE.wage >= WORKPLACE.minWage
  items.push({
    id: "conditions",
    title: "시급 및 근로조건",
    desc: wageOk ? "등록된 시급이 최저임금 이상이에요." : "등록된 시급이 최저임금보다 낮아요.",
    status: wageOk ? "clear" : "need",
    rows: [
      ["시급", won(WORKPLACE.wage)],
      ["2026년 최저임금", won(WORKPLACE.minWage)],
      ["정기 근무", `매주 ${REGULAR_DAYS.join(" · ")}`],
      ["휴게시간", `근무일마다 ${WORKPLACE.breakMin}분`],
    ],
  })

  const extra = list.filter((r) => isReflected(r) && extraMinutes(r) > 0)
  if (extra.length)
    items.push({
      id: "extra",
      title: "추가·변경 근무",
      desc: "확정된 추가 근무 기록이 반영됐어요.",
      status: "clear",
      rows: extra.map((r) => [dateText(r.date), `추가 ${hoursText(extraMinutes(r))}`]),
    })

  if (WEEK_MIN >= 15 * 60)
    items.push({
      id: "allowance",
      title: "수당 적용 조건",
      desc: "등록된 정보를 기준으로 수당 조건을 확인했어요.",
      status: "clear",
      rows: [
        ["주 정기 근무시간", hoursText(WEEK_MIN)],
        ["주휴수당 기준", "주 15시간 이상"],
        ["주휴일", "매주 일요일"],
      ],
    })

  return items
}

// 확인 필요 항목이 하나도 남지 않으면 점검 완료
export const isCheckDone = (items: CheckItem[]) => items.every((i) => i.status !== "need")

// 홈 카드의 점검 상태. 확인 필요가 항상 우선이며, 해결한 항목이 있거나 점검을 마쳤으면 완료로 본다
export function checkProgress(items: CheckItem[], finished: boolean): "need" | "done" | "idle" {
  if (!isCheckDone(items)) return "need"
  return finished || items.some((i) => i.status === "done") ? "done" : "idle"
}

// 예정과 다른 시간으로 확정한 기록이 있고, 그 결과 예상 급여가 처음과 달라졌는지
export const isEditReflected = (records: WorkRecord[]) =>
  records.some((r) => r.choice && !sameShift(r, r.planned)) && calcPay(records).total !== calcPay(INITIAL_RECORDS).total

// UT 성공 판정용. 12월 31일을 시나리오의 근무시간으로 사용자가 확정했는지만 확인하며 저장, 점검 완료, 화면 표시에는 쓰지 않는다
export const matchesScenario = (records: WorkRecord[]) =>
  records.some((r) => r.key === "2026-12-31" && r.status === "confirmed" && r.start === "15:00" && r.end === "22:00" && !r.overnight)
