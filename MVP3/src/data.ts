// 더미 근로조건·근무 기록과 예상 급여 계산. 모든 금액은 날짜별 기록에서 계산한다.

export type Day = "월" | "화" | "수" | "목" | "금" | "토" | "일"
export const WEEKDAYS: Day[] = ["월", "화", "수", "목", "금", "토", "일"]

// 참가자마다 같은 화면을 보도록 앱 속 오늘을 2027년 1월 31일(일)로 고정
export const TODAY = new Date(2027, 0, 31)
// 근무 시작일. 이날부터 오늘까지 모든 근무 기록이 등록되어 있다.
const FIRST_DAY = new Date(2026, 10, 2)
// 캘린더에서 고를 수 있는 첫날
export const MIN_DATE = new Date(2026, 10, 1)

export const WORKPLACE = { name: "카페 소소한하루", wage: 11000, breakMin: 30 }

const REGULAR: Partial<Record<Day, [string, string]>> = {
  월: ["15:00", "20:00"],
  화: ["15:00", "20:00"],
  목: ["16:00", "21:00"],
  토: ["12:00", "17:00"],
}

export const REGULAR_DAYS = WEEKDAYS.filter((d) => REGULAR[d])

// 정기 근무와 다른 날. 정기 근무일이면 실제 종료 시각이 늦어진 연장 근무, 아니면 추가 출근.
const EXTRA: Record<string, [string, string]> = {
  "2026-12-16": ["15:00", "20:00"],
  "2027-01-13": ["15:00", "20:00"],
  "2027-01-14": ["16:00", "23:00"],
  "2027-01-20": ["15:00", "20:00"],
  "2027-01-21": ["16:00", "23:00"],
  "2027-01-24": ["12:00", "17:00"],
  "2027-01-26": ["15:00", "22:00"],
}

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const dayOf = (d: Date): Day => WEEKDAYS[(d.getDay() + 6) % 7]
const pad = (n: number) => String(n).padStart(2, "0")
const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

export interface WorkRecord {
  date: Date
  start: string
  end: string
  // 휴게시간을 뺀 유급 근무시간(분)
  regular: number
  overtime: number
  holiday: number
  // 22시 이후 근무(분). 위 시간과 겹치며 가산분만 따로 계산한다.
  night: number
}

const NIGHT_START = 22 * 60

function buildRecords(): WorkRecord[] {
  const list: WorkRecord[] = []
  for (let d = FIRST_DAY; d <= TODAY; d = addDays(d, 1)) {
    const plan = REGULAR[dayOf(d)]
    const actual = EXTRA[dateKey(d)] ?? plan
    if (!actual) continue
    const [start, end] = actual
    const paid = toMin(end) - toMin(start) - WORKPLACE.breakMin
    const regular = plan ? toMin(plan[1]) - toMin(plan[0]) - WORKPLACE.breakMin : 0
    const isHoliday = dayOf(d) === "일" // 계약상 주휴일
    list.push({
      date: d,
      start,
      end,
      regular,
      overtime: isHoliday ? 0 : paid - regular,
      holiday: isHoliday ? paid : 0,
      night: Math.max(0, toMin(end) - NIGHT_START),
    })
  }
  return list
}

export const RECORDS = buildRecords()

// 주 소정근로시간(분)과 주휴시간(분): 소정근로시간 ÷ 40시간 × 8시간
export const WEEK_MIN = Object.values(REGULAR).reduce((n, [s, e]) => n + toMin(e) - toMin(s) - WORKPLACE.breakMin, 0)
const WEEKLY_HOLIDAY_MIN = (WEEK_MIN / 40) * 8

export function plannedShift(d: Date) {
  const s = REGULAR[dayOf(d)]
  return s ? `${s[0]} ~ ${s[1]}` : null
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
export const hoursText = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return !m ? `${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`
}
// 계산식에 쓰는 소수 표기 (76시간 30분 → 76.5시간)
const hoursNum = (min: number) => `${Number((min / 60).toFixed(2))}시간`
export const dateText = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일 (${dayOf(d)})`
export const fullDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`

// ── 기간 ───────────────────────────────────────────────────

export type PeriodOption = "this" | "last" | "custom"
export interface Period {
  option: PeriodOption
  from: Date
  to: Date
}

export function presetRange(option: "this" | "last") {
  const y = TODAY.getFullYear()
  const m = TODAY.getMonth() - (option === "last" ? 1 : 0)
  return { from: new Date(y, m, 1), to: new Date(y, m + 1, 0) }
}

// 홈 카드와 급여 조회 화면의 첫 기간. 두 화면의 금액이 항상 같도록 함께 쓴다.
export const DEFAULT_PERIOD: Period = { option: "this", ...presetRange("this") }

export const daysInRange = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86400000) + 1

// ── 급여 계산 ──────────────────────────────────────────────

export type ItemKey = "base" | "weekly" | "overtime" | "night" | "holiday"

export interface PayItem {
  key: ItemKey
  name: string
  amount: number
  minutes: number
  summary: string // 결과 목록에서 항목명 아래에 보이는 반영 시간
  formula: string
  basis: string
  emptyReason: string
  conditions: [string, string][]
  recordTitle: string
  records: { id: string; title: string; sub: string; value: string }[]
}

export interface PayResult {
  total: number
  extraTotal: number
  days: number
  minutes: number
  items: PayItem[]
}

const pay = (min: number, rate: number) => Math.round((min * WORKPLACE.wage * rate) / 60)
const sum = (list: WorkRecord[], key: "regular" | "overtime" | "holiday" | "night") => list.reduce((n, r) => n + r[key], 0)

export function calcPay(from: Date, to: Date): PayResult {
  const list = RECORDS.filter((r) => r.date >= from && r.date <= to)
  const pick = (key: "regular" | "overtime" | "holiday" | "night", label: string) =>
    list
      .filter((r) => r[key] > 0)
      .map((r) => ({
        id: dateKey(r.date),
        title: dateText(r.date),
        sub: `${r.start} ~ ${r.end}`,
        value: `${label} ${hoursText(r[key])}`,
      }))

  // 주휴일(일요일)이 기간에 들어 있고 그 주 정기 근무를 모두 채웠으면 반영
  const weeks: Date[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (dayOf(d) !== "일") continue
    const monday = addDays(d, -6)
    if (sum(RECORDS.filter((r) => r.date >= monday && r.date <= d), "regular") >= WEEK_MIN) weeks.push(d)
  }

  const base = sum(list, "regular")
  const overtime = sum(list, "overtime")
  const night = sum(list, "night")
  const holiday = sum(list, "holiday")
  const weekly = weeks.length * WEEKLY_HOLIDAY_MIN
  const wage = won(WORKPLACE.wage)
  const wageRow: [string, string] = ["시급", wage]
  const breakRow: [string, string] = ["휴게시간", `근무일마다 ${WORKPLACE.breakMin}분 제외`]
  const sizeRow: [string, string] = ["사업장 규모", "상시근로자 5명 이상"]

  const items: PayItem[] = [
    {
      key: "base",
      name: "기본급",
      amount: pay(base, 1),
      minutes: base,
      summary: hoursText(base),
      formula: `${hoursNum(base)} × ${wage}`,
      basis: "정기 근무일정에 따라 일한 시간에 시급을 곱해 계산해요. 휴게시간은 근무시간에서 제외돼요.",
      emptyReason: "선택한 기간에 정기 근무 기록이 없어요.",
      conditions: [wageRow, ["정기 근무", "월 · 화 · 목 · 토"], breakRow, ["반영된 근무시간", hoursText(base)]],
      recordTitle: "반영된 근무 기록",
      records: pick("regular", "정기"),
    },
    {
      key: "weekly",
      name: "주휴수당",
      amount: pay(weekly, 1),
      minutes: weekly,
      summary: `${weeks.length}주분`,
      formula: `${hoursNum(WEEKLY_HOLIDAY_MIN)} × ${weeks.length}주 × ${wage}`,
      basis:
        "주 15시간 이상 일하기로 하고 정해진 근무일에 모두 출근하면 받을 수 있어요. 일주일 정기 근무시간을 40시간으로 나눈 뒤 8시간을 곱하고, 주휴일이 속한 기간에 반영해요.",
      emptyReason: "선택한 기간에 주휴수당이 발생한 주가 없어요.",
      conditions: [
        wageRow,
        ["주 정기 근무시간", hoursText(WEEK_MIN)],
        ["주휴일", "매주 일요일"],
        ["1주 주휴시간", `${hoursNum(WEEK_MIN)} ÷ 40시간 × 8시간 = ${hoursNum(WEEKLY_HOLIDAY_MIN)}`],
      ],
      recordTitle: "반영된 주",
      records: weeks.map((d) => ({
        id: dateKey(d),
        title: `${dateText(addDays(d, -6))} ~ ${dateText(d)}`,
        sub: `정기 근무 ${hoursText(WEEK_MIN)} 모두 출근`,
        value: hoursNum(WEEKLY_HOLIDAY_MIN),
      })),
    },
    {
      key: "overtime",
      name: "연장근로수당",
      amount: pay(overtime, 1.5),
      minutes: overtime,
      summary: hoursText(overtime),
      formula: `${hoursNum(overtime)} × ${wage} × 1.5`,
      basis: "정기 근무시간보다 더 일한 시간에 시급의 1.5배를 곱해 계산해요. 추가로 출근한 날과 늦게 퇴근한 시간이 포함돼요.",
      emptyReason: "선택한 기간에 연장근로 기록이 없어요.",
      conditions: [wageRow, sizeRow, ["적용 배율", "1.5배 (가산 50% 포함)"], ["반영된 근무시간", hoursText(overtime)]],
      recordTitle: "반영된 근무 기록",
      records: pick("overtime", "연장"),
    },
    {
      key: "night",
      name: "야간근로수당",
      amount: pay(night, 0.5),
      minutes: night,
      summary: hoursText(night),
      formula: `${hoursNum(night)} × ${wage} × 0.5`,
      basis: "오후 10시부터 다음 날 오전 6시 사이에 일한 시간에 시급의 50%를 더해요. 해당 시간의 기본 임금은 다른 항목에 이미 포함돼 있어요.",
      emptyReason: "선택한 기간에 오후 10시 이후 근무 기록이 없어요.",
      conditions: [wageRow, sizeRow, ["적용 배율", "0.5배 (가산분)"], ["반영된 근무시간", hoursText(night)]],
      recordTitle: "반영된 근무 기록",
      records: pick("night", "야간"),
    },
    {
      key: "holiday",
      name: "휴일근로수당",
      amount: pay(holiday, 1.5),
      minutes: holiday,
      summary: hoursText(holiday),
      formula: `${hoursNum(holiday)} × ${wage} × 1.5`,
      basis: "주휴일인 일요일에 일한 시간에 시급의 1.5배를 곱해 계산해요.",
      emptyReason: "선택한 기간에 휴일근로 기록이 없어요.",
      conditions: [
        wageRow,
        sizeRow,
        ["주휴일", "매주 일요일"],
        breakRow,
        ["적용 배율", "1.5배 (가산 50% 포함)"],
        ["반영된 근무시간", hoursText(holiday)],
      ],
      recordTitle: "반영된 근무 기록",
      records: pick("holiday", "휴일"),
    },
  ]

  const total = items.reduce((n, i) => n + i.amount, 0)
  return { total, extraTotal: total - items[0].amount, days: list.length, minutes: base + overtime + holiday, items }
}
