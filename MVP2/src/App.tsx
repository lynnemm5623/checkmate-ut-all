import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { ScreenStack } from "@/components/screen-stack"
import { FreezeStore, StoreProvider, useStore, type Screen } from "@/store"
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
  const { state, toastData, dismissToast } = useStore()
  return (
    <>
      <ScreenStack stack={state.stack} via={state.via}>
        {(screen, leaving) => {
          const Current = SCREENS[screen]
          return (
            <FreezeStore frozen={leaving}>
              {/* 등록하면 홈을 새로 그려 맨 위부터 보여 준다 */}
              <Current key={screen === "home" ? String(!!state.saved) : screen} />
            </FreezeStore>
          )
        }}
      </ScreenStack>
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
