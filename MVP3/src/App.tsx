import type { JSX } from "react"
import { PhoneFrame, Toast } from "@/components/shell"
import { StoreProvider, useStore, type Screen } from "@/store"
import { HomeScreen } from "@/screens/home"
import { PayScreen } from "@/screens/pay"
import { DetailScreen } from "@/screens/detail"

const SCREENS: Record<Screen, () => JSX.Element> = { home: HomeScreen, pay: PayScreen, detail: DetailScreen }

function Router() {
  const { screen, toastData, dismissToast } = useStore()
  const Current = SCREENS[screen]
  return (
    <>
      <div key={screen} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-200">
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
