import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { StoreProvider, useStore, type Screen } from "@/store"
import { HomeScreen } from "@/screens/home"
import { SalaryScreen } from "@/screens/salary"
import { PayScreen } from "@/screens/pay"
import { CheckScreen } from "@/screens/check"
import { ItemScreen } from "@/screens/item"
import { EditScreen } from "@/screens/edit"

const SCREENS: Record<Screen, () => JSX.Element> = {
  home: HomeScreen,
  salary: SalaryScreen,
  pay: PayScreen,
  check: CheckScreen,
  item: ItemScreen,
  edit: EditScreen,
}

function Router() {
  const { screen, checkDone, toastData, dismissToast } = useStore()
  const Current = SCREENS[screen]
  return (
    <>
      <div key={screen} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-200">
        <Current />
      </div>
      <Toast data={toastData} onDismiss={dismissToast} low={screen === "check" && !checkDone} />
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <PhoneFrame>
        <Router />
      </PhoneFrame>
    </StoreProvider>
  )
}
