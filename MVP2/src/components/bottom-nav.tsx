import { ClipboardList, Home, User, Wallet } from "lucide-react"
import { useStore } from "@/store"

export function BottomNav({ active }: { active: "홈" | "근무" }) {
  const { reset, toast } = useStore()
  const soon = () => toast("지금은 사용할 수 없는 메뉴예요.")
  const items = [
    { icon: Home, label: "홈", onClick: () => reset(["home"], "tab") },
    { icon: ClipboardList, label: "근무", onClick: () => reset(["home", "manage"], "tab") },
    { icon: Wallet, label: "급여", onClick: soon },
    { icon: User, label: "마이페이지", onClick: soon },
  ]
  return (
    <nav className="grid shrink-0 grid-cols-4 border-t bg-background pt-2 pb-5">
      {items.map(({ icon: Icon, label, onClick }) => (
        <button
          key={label}
          onClick={onClick}
          aria-current={label === active ? "page" : undefined}
          className={`flex h-12 flex-col items-center justify-center gap-1 text-[11px] ${label === active ? "font-semibold text-foreground" : "text-muted-foreground"}`}
        >
          <Icon className="size-5" />
          {label}
        </button>
      ))}
    </nav>
  )
}
