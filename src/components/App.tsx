import { useTheme } from '../hooks/useTheme.ts'
import ThemeSwitch from './ThemeSwitch.tsx'

function App() {
  const { preference, setPreference } = useTheme()

  return (
    <main>
      <header className="page-header">
        <h1>Contribution Log</h1>
        <ThemeSwitch preference={preference} onChange={setPreference} />
      </header>
    </main>
  )
}

export default App
