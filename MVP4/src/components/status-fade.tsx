import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { durationMs, easing } from "@/lib/motion"

// 상태나 금액이 바뀌면 이전 내용과 새 내용을 짧은 Fade로 교체한다. 화면 전환이 끝난 뒤에 보이도록 그만큼 기다린다.
// children에는 스토어를 읽는 컴포넌트 대신 값이 정해진 요소를 넘긴다 (사라지는 쪽이 새 값으로 바뀌지 않게)
export function StatusFade({ id, children }: { id: string; children: React.ReactNode }) {
  const transition = { duration: durationMs("status") / 1000, delay: durationMs("normal") / 1000, ease: easing("standard") }
  return (
    <span className="grid justify-items-start">
      <AnimatePresence initial={false}>
        <motion.span
          key={id}
          className="col-start-1 row-start-1 flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition }}
          exit={{ opacity: 0, transition }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
