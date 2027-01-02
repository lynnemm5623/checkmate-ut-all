// 정기 근무일정 데이터 모델, 더미 근로조건, 검증·계산·표시 함수

export type Day = "월" | "화" | "수" | "목" | "금" | "토" | "일"
export const WEEKDAYS: Day[] = ["월", "화", "수", "목", "금", "토", "일"]

export interface Shift {
  start: string // "HH:mm", 미입력은 ""
  end: string
  overnight: boolean // 자정을 넘겨 다음 날 끝나는 근무
}

export interface Schedule {
  days: Day[]
  // 선택 해제한 요일의 시간도 남겨 두어 다시 선택하면 복원된다
  shifts: Partial<Record<Day, Shift>>
}

export const EMPTY_SHIFT: Shift = { start: "", end: "", overnight: false }
export const EMPTY_SCHEDULE: Schedule = { days: [], shifts: {} }

// 이미 등록된 근로조건(더미). 근무 요일·시간은 과업의 힌트가 되므로 두지 않는다.
export const WORKPLACE = { name: "카페 소소한하루", wage: 10320 }

// 실제 근무 기록 존재 여부. MVP2에는 근무 기록 기능이 없어 항상 없음
export const HAS_WORK_RECORDS: boolean = false

// 참가자마다 같은 화면을 보도록 앱 속 오늘을 2027년 1월 4일(월)로 고정
export const TODAY = new Date(2027, 0, 4)

export const shiftOf = (s: Schedule, d: Day): Shift => s.shifts[d] ?? EMPTY_SHIFT
export const sortDays = (days: Day[]) => WEEKDAYS.filter((d) => days.includes(d))

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

// 근무 시간(분). 입력이 덜 됐거나 잘못됐으면 0
export function shiftMinutes(s: Shift) {
  if (validateShift(s)) return 0
  return toMin(s.end) - toMin(s.start) + (s.overnight ? 24 * 60 : 0)
}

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

export const weekMinutes = (s: Schedule) => s.days.reduce((n, d) => n + shiftMinutes(shiftOf(s, d)), 0)

// Useberry UT 판별용 기준 근무일정. 화면에는 쓰지 않는다 (참가자에게 정답을 노출하지 않음)
const UT_TARGET: Partial<Record<Day, Shift>> = {
  월: { start: "15:00", end: "20:00", overnight: false },
  화: { start: "15:00", end: "20:00", overnight: false },
  목: { start: "16:00", end: "21:00", overnight: false },
}

// 모든 요일이 기준과 같은지. 선택하지 않은 요일에 남아 있는 시간은 등록된 것이 아니므로 보지 않는다
export const matchesTarget = (s: Schedule) =>
  WEEKDAYS.every((d) => {
    const want = UT_TARGET[d]
    if (!want || !s.days.includes(d)) return !want && !s.days.includes(d)
    const got = shiftOf(s, d)
    return got.start === want.start && got.end === want.end && got.overnight === want.overnight
  })

export const formatShift = (s: Shift) => `${s.start} ~ ${s.overnight ? "다음 날 " : ""}${s.end}`

export const hoursText = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return !m ? `${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`
}

export const won = (n: number) => n.toLocaleString("ko-KR") + "원"

export const dayOf = (date: Date): Day => WEEKDAYS[(date.getDay() + 6) % 7]
export const sameDate = (a: Date, b: Date) => a.toDateString() === b.toDateString()
export const dateText = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일 (${dayOf(d)})`

// 등록한 날(오늘)부터 매주 반복
export function shiftOn(s: Schedule | null, date: Date): Shift | null {
  if (!s || date < TODAY) return null
  const d = dayOf(date)
  return s.days.includes(d) ? shiftOf(s, d) : null
}

// 이번 달 예정 근무 합계와 예상 급여 (휴게시간을 빼기 전 기준)
export function monthSummary(s: Schedule) {
  const last = new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 0).getDate()
  let count = 0
  let minutes = 0
  for (let i = 1; i <= last; i++) {
    const shift = shiftOn(s, new Date(TODAY.getFullYear(), TODAY.getMonth(), i))
    if (shift) {
      count++
      minutes += shiftMinutes(shift)
    }
  }
  return { count, minutes, pay: Math.round((minutes * WORKPLACE.wage) / 60) }
}
