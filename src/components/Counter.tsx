import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <button type="button" className="counter" onClick={() => setCount((c) => c + 1)}>
      点击次数：{count}
    </button>
  )
}
