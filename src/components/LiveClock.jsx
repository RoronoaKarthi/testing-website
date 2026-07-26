import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function LiveClock({ compact = false }) {
  const [now, setNow] = useState(new Date())
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const time = now.toLocaleTimeString([], { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' })

  if (compact) {
    return (
      <div className="live-clock compact" title="Your local time">
        <motion.span
          className="lc-dot"
          animate={{ opacity: [1, 0.3, 1], scale: [1, 0.8, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <span className="lc-time-compact" style={{ display: 'inline-flex' }}>
          {time.split('').map((ch, i) => (
            <span key={i} style={{ display: 'inline-grid', overflow: 'hidden', width: ch === ':' ? '0.4em' : '0.62em' }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={ch + i}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  style={{ gridArea: '1 / 1' }}
                >
                  {ch}
                </motion.span>
              </AnimatePresence>
            </span>
          ))}
        </span>
      </div>
    )
  }

  const date = now.toLocaleDateString([], { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric' })
  const tzLabel = tz?.replace(/_/g, ' ')

  return (
    <motion.div
      className="live-clock"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.55, duration: 0.6, ease: 'easeOut' }}
    >
      <div className="lc-time">
        {time.split('').map((ch, i) => (
          ch === ':' ? (
            <span key={i} className="lc-colon">{ch}</span>
          ) : (
            <span key={i} className="lc-digit" style={{ display: 'inline-grid', overflow: 'hidden' }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={ch + i}
                  initial={{ y: -14, opacity: 0, rotateX: 90 }}
                  animate={{ y: 0, opacity: 1, rotateX: 0 }}
                  exit={{ y: 14, opacity: 0, rotateX: -90 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  style={{ gridArea: '1 / 1' }}
                >
                  {ch}
                </motion.span>
              </AnimatePresence>
            </span>
          )
        ))}
      </div>
      <div className="lc-date">{date}{tzLabel ? ` · ${tzLabel}` : ''}</div>
    </motion.div>
  )
}
