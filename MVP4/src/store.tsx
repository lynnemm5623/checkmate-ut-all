import * as React from "react"
import { INITIAL_RECORDS, buildChecklist, isCheckDone, manualBase, matchesScenario, type CheckId, type CheckItem, type Shift, type TimeChoice, type WorkRecord } from "@/data"
import type { Via } from "@/components/screen-stack"

export type Screen = "home" | "salary" | "pay" | "check" | "item" | "edit"

// 저장하지 않은 선택과 직접 입력값. choice가 null이면 아직 고르지 않은 상태
export interface Draft {
  choice: TimeChoice | null
  shift: Shift
}
export const draftOf = (s: AppState, r: WorkRecord): Draft => s.drafts[r.key] ?? { choice: r.choice ?? null, shift: manualBase(r) }

interface AppState {
  stack: Screen[]
  via: Via // 마지막 이동의 전환 방식. null이면 스택 길이로 정한다
  records: WorkRecord[] // 새로고침하면 초기 상태로 돌아간다
  item: CheckId
  finished: boolean // 점검 마치기를 누른 적이 있음
  drafts: Record<string, Draft> // 화면을 나갔다 와도 유지
}

const initial: AppState = { stack: ["home"], via: null, records: INITIAL_RECORDS, item: "attendance", finished: false, drafts: {} }

// 확인 필요 항목을 위에 두고, 해결된 뒤에도 순서를 바꾸지 않는다
const ORDER = buildChecklist(INITIAL_RECORDS)
  .sort((a, b) => Number(b.status === "need") - Number(a.status === "need"))
  .map((i) => i.id)

export interface ToastData {
  msg: string
  action?: { label: string; onClick: () => void }
}

interface Store {
  state: AppState
  screen: Screen
  checklist: CheckItem[]
  checkDone: boolean // 모든 점검 항목이 해결됨
  back: () => void
  goHome: () => void
  openSalary: () => void // 하단 급여 탭
  openPay: () => void // 예상 급여 상세
  openCheck: () => void
  finishCheck: () => void // 사전점검에 들어오기 직전 화면으로 복귀
  openItem: (id: CheckId) => void
  openEdit: () => void
  pickTime: (record: WorkRecord, choice: TimeChoice) => void
  patchDraft: (record: WorkRecord, patch: Partial<Shift>) => void
  saveRecord: (key: string, shift: Shift, choice: TimeChoice) => void
  toast: (msg: string) => void
  dismissToast: () => void
  toastData: ToastData | null
}

const Ctx = React.createContext<Store | null>(null)

const pop = (s: AppState): AppState => (s.stack.length > 1 ? { ...s, stack: s.stack.slice(0, -1), via: null } : s)
const push = (screen: Screen) => (s: AppState): AppState => ({ ...s, stack: [...s.stack, screen], via: null })
const toCheck = (stack: Screen[]) => stack.slice(0, stack.indexOf("check") + 1)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState(initial)
  const [toastData, setToast] = React.useState<ToastData | null>(null)
  const timer = React.useRef(0)
  const screen = state.stack[state.stack.length - 1]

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

  const checklist = React.useMemo(() => {
    const rank = (i: CheckItem) => (ORDER.includes(i.id) ? ORDER.indexOf(i.id) : ORDER.length)
    return buildChecklist(state.records).sort((a, b) => rank(a) - rank(b))
  }, [state.records])
  const checkDone = isCheckDone(checklist)

  // 진행자·분석 도구용 기록: 화면마다 주소의 # 뒤가 바뀐다.
  // #check 점검 미완료 / #check-1 점검 완료, UT 성공 아님 / #check-2 점검 완료, UT 성공
  const utSuccess = checkDone && matchesScenario(state.records)
  const checkName = !checkDone ? "check" : utSuccess ? "check-2" : "check-1"
  React.useEffect(() => {
    const name = screen === "check" ? checkName : screen === "item" ? `item-${state.item}` : screen
    try {
      history.replaceState({ ut: true }, "", `#${name}`)
    } catch {
      // 주소를 바꿀 수 없는 환경에서는 아래 기록만 사용
    }
    const w = window as unknown as { __ut?: { path: string[]; checkedAt: string | null; successAt: string | null } }
    const log = (w.__ut ??= { path: [], checkedAt: null, successAt: null })
    if (log.path[log.path.length - 1] !== name) log.path.push(name)
    const now = new Date().toISOString()
    if (checkDone) log.checkedAt ??= now // 처음 점검을 완료한 시각
    log.successAt = utSuccess ? (log.successAt ?? now) : null // 성공 시각. 최종 상태 기준이라 다른 시간으로 바꾸면 지운다
  }, [screen, state.item, checkName, checkDone, utSuccess])

  const toast = (msg: string) => {
    setToast({ msg })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2600)
  }

  const store: Store = {
    state,
    screen,
    checklist,
    checkDone,
    back: () => setState(pop),
    goHome: () => setState((s) => ({ ...s, stack: ["home"], via: "tab" })),
    openSalary: () => setState((s) => ({ ...s, stack: ["home", "salary"], via: "tab" })),
    openPay: () => setState(push("pay")),
    openCheck: () => setState(push("check")),
    finishCheck: () => setState((s) => ({ ...s, finished: true, stack: toCheck(s.stack).slice(0, -1), via: null })),
    openItem: (item) => setState((s) => push("item")({ ...s, item })),
    openEdit: () => setState(push("edit")),
    pickTime: (r, choice) => setState((s) => ({ ...s, drafts: { ...s.drafts, [r.key]: { ...draftOf(s, r), choice } } })),
    patchDraft: (r, patch) =>
      setState((s) => {
        const draft = draftOf(s, r)
        return { ...s, drafts: { ...s.drafts, [r.key]: { ...draft, shift: { ...draft.shift, ...patch } } } }
      }),
    saveRecord: (key, shift, choice) => {
      setState((s) => {
        const { [key]: _, ...drafts } = s.drafts
        return {
          ...s,
          drafts,
          records: s.records.map((r) => (r.key === key ? { ...r, ...shift, status: "confirmed", choice } : r)),
          stack: toCheck(s.stack),
          via: null,
        }
      })
      toast("근무 기록을 저장했어요.")
    },
    toastData,
    toast,
    dismissToast: () => {
      window.clearTimeout(timer.current)
      setToast(null)
    },
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// 퇴장 중이거나 가려진 화면은 마지막으로 보이던 상태로 고정한다.
// 전환 중에 내용이 바뀌지 않고, 가려진 동안 바뀐 상태는 그 화면으로 돌아올 때 모션과 함께 반영된다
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
