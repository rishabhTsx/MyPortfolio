import { useImperativeHandle, useState } from 'react'

// Only the camera layers rerender when the scroll timeline crosses an edge.
export default function Camera({ ref }) {
  const [visible, setVisible] = useState(false)
  useImperativeHandle(ref, () => setVisible, [])
  return (
    <div className="capture" aria-hidden="true">
      <div className="snapshot">
        {visible && (
          <div className="camera">
            <div className="lens" />
            <div className="iris" />
            <div className="reflection" />
            <i />
          </div>
        )}
      </div>
      <div className="flash" />
    </div>
  )
}
