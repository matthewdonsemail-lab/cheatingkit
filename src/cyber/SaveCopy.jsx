import { useRef, useState } from 'react'
import { saveCopy } from './reportApi.js'

// Save a copy: a menu with the report as a PDF or as the web page. It is the menu of Send to Agent, with its look, and its button keeps
// the name "Save a copy" that Send to Agent points to. Each choice is also a real link to the file, so a browser without this code
// still gets it.
const FORMATS = [
  { format: 'pdf', name: 'PDF', making: 'Making the PDF. This can take a minute.' },
  { format: 'html', name: 'Web page', making: 'Saving the web page.' },
]

export default function SaveCopy() {
  const root = useRef(null)
  const [open, setOpen] = useState(false)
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
  const leave = (event) => { if (!root.current.contains(event.relatedTarget)) setOpen(false) }
  const escape = (event) => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault() // close the menu, not the report
    setOpen(false)
  }
  return (
    <div className={`send${open ? ' is-open' : ''}`} ref={root} onBlur={leave} onKeyDown={escape}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)} onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}>
      <button type="button" className="button button-outline" aria-expanded={open} aria-controls="save-menu" aria-busy={making ? 'true' : undefined} onClick={() => setOpen(true)}>
        {making ? <>Making<span>{making === 'pdf' ? 'the PDF' : 'the page'}</span></> : <>Save<span>a copy</span></>}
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
