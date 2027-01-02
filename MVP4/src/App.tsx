import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { ScreenStack } from "@/components/screen-stack"
import { FreezeStore, StoreProvider, useStore, type Screen } from "@/store"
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
  const { state, screen, checkDone, toastData, dismissToast } = useStore()
  return (
    <>
      <ScreenStack stack={state.stack} via={state.via}>
        {(name, covered) => {
          const Current = SCREENS[name]
          return (
            <FreezeStore frozen={covered}>
              <Current />
            </FreezeStore>
          )
        }}
      </ScreenStack>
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
