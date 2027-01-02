import * as React from "react"
import type { Via } from "@/components/screen-stack"
import { EMPTY_SCHEDULE, matchesTarget, shiftOf, sortDays, type Day, type Schedule, type Shift } from "@/data"

export type Screen = "home" | "manage" | "regular" | "setup" | "confirm" | "done" | "calendar"

interface AppState {
  stack: Screen[]
  via: Via // 이번 이동의 전환 방식. null이면 스택 길이로 진입·복귀를 정한다
  draft: Schedule // 입력 중인 근무일정. 화면을 오가도 유지되고 새로고침하면 초기화
  saved: Schedule | null // 등록된 근무일정
  updated: boolean // 이미 등록된 근무일정을 수정해 저장했는지
  focusDay: Day | "days" | null // 확인 화면에서 수정하러 온 요일. "days"는 근무 요일 선택
}

const initial: AppState = { stack: ["home"], via: null, draft: EMPTY_SCHEDULE, saved: null, updated: false, focusDay: null }

export interface ToastData {
  msg: string
  action?: { label: string; onClick: () => void }
}

interface Store {
  state: AppState
  screen: Screen
  go: (s: Screen) => void
  back: () => void
  reset: (stack: Screen[], via?: Via) => void
  setDays: (days: Day[]) => void
  patchShift: (days: Day[], patch: Partial<Shift>) => void
  editDay: (d: Day | "days") => void
  editSaved: () => void
  save: () => void
  restoreDay: (d: Day, shift: Shift) => void
  toast: (msg: string, action?: ToastData["action"]) => void
  dismissToast: () => void
  toastData: ToastData | null
}

const Ctx = React.createContext<Store | null>(null)

const pop = (s: AppState): AppState => ({
  ...s,
  // 완료 화면에서는 저장 전 단계로 돌아가지 않고 홈으로 간다
  stack: s.stack.at(-1) === "done" ? ["home"] : s.stack.length > 1 ? s.stack.slice(0, -1) : s.stack,
  via: null,
  focusDay: null,
})

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState(initial)
  const [toastData, setToast] = React.useState<ToastData | null>(null)
  const timer = React.useRef(0)

  // 휴대폰의 뒤로가기로 페이지를 벗어나 입력이 사라지지 않도록 앱 안에서 처리
  React.useEffect(() => {
    const guard = () => {
      try {
        history.pushState({ ut: true }, "")
      } catch {
        // 기록 조작이 막힌 환경에서는 화면 안의 뒤로가기만 사용
      }
    }
    const onPop = () => {
      setState(pop)
      guard()
    }
    guard()
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  const store: Store = {
    state,
    screen: state.stack[state.stack.length - 1],
    toastData,
    toast: (msg, action) => {
      setToast({ msg, action })
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setToast(null), action ? 5000 : 2200)
    },
    dismissToast: () => {
      window.clearTimeout(timer.current)
      setToast(null)
    },
    go: (sc) => setState((s) => ({ ...s, stack: [...s.stack, sc], via: null, focusDay: null })),
    back: () => setState(pop),
    reset: (stack, via = null) => setState((s) => ({ ...s, stack, via, focusDay: null })),
    setDays: (days) => setState((s) => ({ ...s, draft: { ...s.draft, days: sortDays(days) } })),
    patchShift: (days, patch) =>
      setState((s) => {
        const shifts = { ...s.draft.shifts }
        for (const d of days) shifts[d] = { ...shiftOf(s.draft, d), ...patch }
        return { ...s, draft: { ...s.draft, shifts } }
      }),
    // 삭제한 요일을 실행 취소로 되돌린다
    restoreDay: (d, shift) =>
      setState((s) => ({
        ...s,
        draft: { days: sortDays([...s.draft.days, d]), shifts: { ...s.draft.shifts, [d]: shift } },
      })),
    // 확인 화면은 항상 설정 화면 다음에 오므로 한 단계 돌아가 수정한다
    editDay: (d) => setState((s) => ({ ...pop(s), focusDay: d })),
    editSaved: () => setState((s) => ({ ...s, draft: s.saved ?? s.draft, stack: [...s.stack, "setup"], via: null })),
    save: () => {
      const saved = state.draft
      // Useberry UT 판별용 해시. Useberry는 화면이 바뀔 때 주소를 비교하므로 완료 화면을 그리기 전에 바꾼다 (뒤로 가기 기록은 늘리지 않는다)
      history.replaceState(history.state, "", matchesTarget(saved) ? "#ut-done-correct" : "#ut-done-incorrect")
      setState((s) => ({ ...s, updated: !!s.saved, saved, stack: [...s.stack, "done"], via: null }))
    },
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// 퇴장 중인 화면은 나가기 직전 상태로 고정한다 (전환 중에 내용이 바뀌는 것을 막는다)
export function FreezeStore({ frozen, children }: { frozen: boolean; children: React.ReactNode }) {
  const store = useStore()
  const last = React.useRef(store)
  if (!frozen) last.current = store
  return <Ctx.Provider value={last.current}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = React.useContext(Ctx)
  if (!s) throw new Error("StoreProvider 필요")
  return s
}
