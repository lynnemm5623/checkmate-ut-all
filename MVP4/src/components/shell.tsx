import * as React from "react"
import { ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ToastData } from "@/store"

export const FrameContext = React.createContext<HTMLElement | null>(null)

// 데스크톱에서는 휴대폰 프레임, 모바일에서는 전체 화면
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  const [el, setEl] = React.useState<HTMLDivElement | null>(null)
  return (
    <div className="flex min-h-dvh items-center justify-center sm:py-8">
      <div
        ref={setEl}
        className="relative flex h-dvh w-full flex-col overflow-hidden bg-background sm:h-[844px] sm:w-[390px] sm:rounded-[44px] sm:border-[10px] sm:border-neutral-900 sm:shadow-2xl"
      >
        <StatusBar />
        <FrameContext.Provider value={el}>{children}</FrameContext.Provider>
      </div>
    </div>
  )
}

function StatusBar() {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between px-7 text-[15px] font-semibold">
      <span>9:41</span>
      <span className="flex items-center gap-1.5" aria-hidden>
        <span className="flex items-end gap-[2px]">
          {[4, 6, 8, 10].map((h) => (
            <span key={h} className="w-[3px] rounded-sm bg-foreground" style={{ height: h }} />
          ))}
        </span>
        <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-foreground/60 p-[1.5px]">
          <span className="block h-full w-3/4 rounded-[1px] bg-foreground" />
        </span>
      </span>
    </div>
  )
}

export function AppBar({ title, onBack, right }: { title?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <header className="relative flex h-14 shrink-0 items-center justify-center px-2">
      {onBack && (
        <button
          onClick={onBack}
          aria-label="뒤로가기"
          className="absolute left-1 flex size-11 items-center justify-center rounded-full press hover:bg-muted active:bg-muted focus-visible:ring-2 focus-visible:ring-ring outline-none"
        >
          <ChevronLeft className="size-6" />
        </button>
      )}
      {title && <h1 className="text-[17px] font-semibold">{title}</h1>}
      {right && <div className="absolute right-3">{right}</div>}
    </header>
  )
}

export function Body({ className, ...props }: React.ComponentProps<"main">) {
  return <main className={cn("flex-1 overflow-y-auto px-5 pb-6", className)} {...props} />
}

export function BottomBar({ children }: { children: React.ReactNode }) {
  return <div className="shrink-0 border-t bg-background px-5 pt-3 pb-6">{children}</div>
}

// low: 하단 내비게이션이 없는 화면에서 목록을 가리지 않도록 아래에 붙인다
export function Toast({ data, onDismiss, low }: { data: ToastData | null; onDismiss: () => void; low?: boolean }) {
  return (
    <div
      aria-live="polite"
      className={cn(
        "pointer-events-none absolute inset-x-5 z-[60] flex justify-center transition-[opacity,translate] duration-slow motion-reduce:translate-none",
        low ? "bottom-5" : "bottom-28",
        data ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      )}
    >
      {data && (
        <div className={cn("flex items-center rounded-lg bg-neutral-900 pl-4 text-sm text-white shadow-lg", data.action ? "pr-1" : "pr-4")}>
          <span className="py-3">{data.msg}</span>
          {data.action && (
            <button
              onClick={() => {
                data.action?.onClick()
                onDismiss()
              }}
              className="pointer-events-auto ml-2 h-11 rounded-md px-3 font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {data.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
