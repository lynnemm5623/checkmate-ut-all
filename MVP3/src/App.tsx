import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { ScreenStack } from "@/components/screen-stack"
import { FreezeStore, StoreProvider, useStore, type Screen } from "@/store"
import { HomeScreen } from "@/screens/home"
import { PayScreen } from "@/screens/pay"
import { DetailScreen } from "@/screens/detail"

const SCREENS: Record<Screen, () => JSX.Element> = { home: HomeScreen, pay: PayScreen, detail: DetailScreen }

function Router() {
  const { state, toastData, dismissToast } = useStore()
  return (
    <>
      <ScreenStack stack={state.stack} via={state.via}>
        {(screen, leaving) => {
          const Current = SCREENS[screen]
          return (
            <FreezeStore frozen={leaving}>
              <Current />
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
