import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { saveCopy } from './reportApi.js'
import { useMenu } from './useMenu.js'

// Save a copy: a menu with the report as a PDF or as the web page. It is the menu of Send to Agent, with its look, and its button keeps
// the name "Save a copy" that Send to Agent points to. Each choice is also a real link to the file, so a browser without this code
// still gets it.
const FORMATS = [
  { format: 'pdf', name: 'PDF', making: 'Making the PDF. This can take a minute.' },
  { format: 'html', name: 'Web page', making: 'Saving the web page.' },
]

export default function SaveCopy() {
  const { open, press, menu } = useMenu()
  const [making, setMaking] = useState('')           // the format being made, while it is
  const [note, setNote] = useState('')

  const save = async (event, format, text) => {
    event.preventDefault()
    if (making) return
    setMaking(format)
    setNote(text)
    try {
      await saveCopy(format)
      setNote(`Your ${format === 'pdf' ? 'PDF' : 'web page'} is downloading.`)
    } catch (error) {
      setNote(error.message)
    } finally {
      setMaking('')
    }
  }
  return (
    <div {...menu}>
      <button type="button" className="button button-outline" aria-expanded={open} aria-controls="save-menu" aria-busy={making ? 'true' : undefined} onClick={press}>
        {making ? <>Making<span>{making === 'pdf' ? 'the PDF' : 'the page'}</span></> : <>Save<span>a copy</span></>}<Icon name="chevron" />
      </button>
      <div className="send-menu" id="save-menu">
        <div className="send-card">
          <p>Pick a format. Both have the whole report.</p>
          {FORMATS.map(({ format, name, making: text }) => (
            <a key={format} href={`/api/report?save=${format}`} download aria-disabled={making ? 'true' : undefined} onClick={(event) => save(event, format, text)}>{name}</a>
          ))}
          <p role="status">{note || 'Pick one to save it.'}</p>
        </div>
      </div>
    </div>
  )
}
