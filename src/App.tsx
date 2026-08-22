import Canvas from "#components/canvas/canvas"
import useTool from "./store/uiStore"
import { useEffect } from "react"

function App() {
  const { theme } = useTool()

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
  }, [theme])

  return (
    <>
     <Canvas />  
    </>
  )
}

export default App
