import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { StoreProvider, useStore, type Screen } from "@/store"
import { HomeScreen } from "@/screens/home"
import { ManageScreen } from "@/screens/manage"
import { RegularScreen } from "@/screens/regular"
import { SetupScreen } from "@/screens/setup"
import { ConfirmScreen } from "@/screens/confirm"
import { DoneScreen } from "@/screens/done"
import { CalendarScreen } from "@/screens/calendar"

const SCREENS: Record<Screen, () => JSX.Element> = {
  home: HomeScreen,
  manage: ManageScreen,
  regular: RegularScreen,
  setup: SetupScreen,
  confirm: ConfirmScreen,
  done: DoneScreen,
  calendar: CalendarScreen,
}

function Router() {
  const { screen, state, toastData, dismissToast } = useStore()
  const Current = SCREENS[screen]
  return (
    <>
      <div key={screen + state.stack.length} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-200">
        <Current />
      </div>
      <Toast data={toastData} onDismiss={dismissToast} />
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
