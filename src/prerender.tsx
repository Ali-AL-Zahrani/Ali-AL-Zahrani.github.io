// Build-time render of the Log page into index.html, so search engines and link
// previews see the real text before any JavaScript runs.
import { renderToString } from 'react-dom/server'
import Hud from './components/Hud'
import LogPage from './components/LogPage'

export function render() {
  return renderToString(
    <>
      <Hud mode="log" flightReady={false} onMode={() => {}} />
      <div id="main">
        <LogPage />
      </div>
    </>,
  )
}
