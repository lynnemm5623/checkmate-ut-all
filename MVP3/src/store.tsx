import * as React from "react"
import type { Via } from "@/components/screen-stack"
import { DEFAULT_PERIOD, type ItemKey, type Period } from "@/data"

export type Screen = "home" | "pay" | "detail"

interface AppState {
  stack: Screen[]
  via: Via // 이번 이동의 전환 방식. null이면 스택 길이로 진입·복귀를 정한다
  period: Period // 적용된 급여 산정 기간
  item: ItemKey
  sheetOpen: boolean
}

const initial: AppState = { stack: ["home"], via: null, period: DEFAULT_PERIOD, item: "base", sheetOpen: false }

export interface ToastData {
  msg: string
  action?: { label: string; onClick: () => void }
}

interface Store {
  state: AppState
  screen: Screen
  back: () => void
  goHome: () => void
  openPay: (via?: Via) => void
  openDetail: (item: ItemKey) => void
  setSheet: (open: boolean) => void
  applyPeriod: (p: Period) => void
  toast: (msg: string) => void
  dismissToast: () => void
  toastData: ToastData | null
}

const Ctx = React.createContext<Store | null>(null)

// 바텀시트가 열려 있으면 시트만 닫는다
const pop = (s: AppState): AppState =>
  s.sheetOpen ? { ...s, sheetOpen: false } : s.stack.length > 1 ? { ...s, stack: s.stack.slice(0, -1), via: null } : s

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState(initial)
  const [toastData, setToast] = React.useState<ToastData | null>(null)
  const timer = React.useRef(0)

  // 휴대폰의 뒤로가기로 페이지를 벗어나지 않도록 앱 안에서 처리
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
    back: () => setState(pop),
    goHome: () => setState((s) => ({ ...s, stack: ["home"], via: "tab", sheetOpen: false })),
    // 홈 카드의 금액과 이어지도록 들어올 때마다 이번 달부터 보여준다
    openPay: (via = null) => setState((s) => ({ ...s, period: DEFAULT_PERIOD, stack: ["home", "pay"], via })),
    openDetail: (item) => setState((s) => ({ ...s, item, stack: ["home", "pay", "detail"], via: null })),
    setSheet: (sheetOpen) => setState((s) => ({ ...s, sheetOpen })),
    applyPeriod: (period) => setState((s) => ({ ...s, period, sheetOpen: false })),
    toastData,
    toast: (msg) => {
      setToast({ msg })
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setToast(null), 2200)
    },
    dismissToast: () => {
      window.clearTimeout(timer.current)
      setToast(null)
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
