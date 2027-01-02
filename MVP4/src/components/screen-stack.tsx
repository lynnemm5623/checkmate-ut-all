import * as React from "react"
import { durationMs, screenTransitionMs } from "@/lib/motion"
import { cn } from "@/lib/utils"

// 화면 스택 전환. 하위 화면은 오른쪽에서 들어오고(push), 뒤로 가면 오른쪽으로 나간다(pop).
// 아래에 쌓인 화면은 숨긴 채 유지해서 돌아왔을 때 스크롤 위치와 선택 상태가 그대로 남는다.
// 탭 전환(tab)은 방향 없이 짧은 Fade로 바꾼다 (MVP2에서 추가. MVP1에는 실제로 이동하는 탭이 없다).
// 전환 중에는 모든 화면을 inert로 막아 중복 클릭으로 여러 번 이동하지 않게 한다.

type Kind = "push" | "pop" | "tab"

// 스택 길이만으로 방향을 알 수 없을 때 직접 지정한다
export type Via = "push" | "tab" | null

interface Layer<S> {
  id: number
  screen: S
}

interface Nav<S> {
  stack: S[]
  layers: Layer<S>[]
  leaving: Layer<S> | null
  kind: Kind | null
  nextId: number
}

function move<S>(nav: Nav<S>, stack: S[], via: Via): Nav<S> {
  let same = 0
  while (same < stack.length && same < nav.stack.length && stack[same] === nav.stack[same]) same++
  const added = stack.slice(same).map((screen, i) => ({ id: nav.nextId + i, screen }))
  const replaced = same < nav.stack.length // 보던 화면이 스택에서 빠졌는지
  const kind: Kind | null = !replaced && !added.length ? null : (via ?? (stack.length > nav.stack.length ? "push" : "pop"))
  return {
    stack,
    layers: [...nav.layers.slice(0, same), ...added],
    leaving: kind && replaced ? nav.layers[nav.layers.length - 1] : null,
    kind,
    nextId: nav.nextId + added.length,
  }
}

const SLIDE = "transition-none fill-mode-both duration-normal"
// 위 화면: 화면 너비만큼 이동. 아래 화면: 같은 방향으로 1/4만 이동해 이어진 느낌을 준다 (모션 감소 설정에서는 움직이지 않는다)
const TOP: Record<Kind, string> = {
  push: `${SLIDE} ease-enter animate-in slide-in-from-right`,
  pop: `${SLIDE} ease-exit animate-in slide-in-from-left-[25%] motion-reduce:animate-none`,
  tab: "transition-none fill-mode-both duration-fast ease-standard animate-in fade-in-0",
}
const UNDER: Record<Kind, string> = {
  push: `${SLIDE} ease-enter animate-out slide-out-to-left-[25%] motion-reduce:animate-none`,
  pop: "invisible",
  tab: "",
}
// 스택에서 빠지는 화면. pop은 맨 위에서 오른쪽으로 나가고, push와 tab은 새 화면 아래에 깔린다
const LEAVING: Record<Kind, string> = {
  push: UNDER.push,
  pop: `${SLIDE} ease-exit animate-out slide-out-to-right`,
  tab: "",
}

export function ScreenStack<S extends string>({
  stack,
  via,
  children,
}: {
  stack: S[]
  via: Via
  children: (screen: S, covered: boolean) => React.ReactNode // covered: 퇴장 중이거나 다른 화면에 가려짐
}) {
  const [nav, setNav] = React.useState<Nav<S>>(() => ({
    stack,
    layers: stack.map((screen, id) => ({ id, screen })),
    leaving: null,
    kind: null,
    nextId: stack.length,
  }))
  if (nav.stack !== stack) setNav(move(nav, stack, via))

  const { layers, leaving, kind } = nav
  React.useEffect(() => {
    if (!kind) return
    const ms = kind === "tab" ? durationMs("fast") + 50 : screenTransitionMs()
    const t = window.setTimeout(() => setNav((n) => ({ ...n, leaving: null, kind: null })), ms)
    return () => window.clearTimeout(t)
  }, [kind, stack])

  const top = layers.length - 1
  return (
    <div className="relative isolate min-h-0 flex-1 overflow-hidden">
      {[...layers, ...(leaving ? [leaving] : [])].map((l, i) => (
        <div
          key={l.id}
          inert={kind !== null || i !== top}
          className={cn(
            "absolute inset-0 isolate flex flex-col bg-background",
            i > top ? kind && LEAVING[kind] : i === top ? kind && TOP[kind] : i === top - 1 && kind && !leaving ? UNDER[kind] : "invisible",
            i === top && leaving && kind !== "pop" && "z-10"
          )}
        >
          {children(l.screen, i !== top)}
        </div>
      ))}
    </div>
  )
}
