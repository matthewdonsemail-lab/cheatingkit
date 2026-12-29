import { useId, useState } from 'react'
import { Arrow } from './Button.jsx'
import { rich } from './rich.jsx'
import { APP_FILES, readFile, readText } from './checkInput.js'

// The input on the front page: a line of text with a send button and, where words.upload is set, a file instead.
// onSend gets { site } or { file: { name, size } }.
// children: small links and buttons beside the upload.
export default function CheckForm({ words, onSend, children }) {
  const [text, setText] = useState('')
  const [problem, setProblem] = useState(null)
  const said = useId()
  const send = (answer) => {
    setProblem(answer.problem ?? null)
    if (!answer.problem) onSend(answer)
  }
  const pick = (event) => {
    send(readFile(event.target.files[0]))
    event.target.value = '' // so the same file can be picked again
  }
  return (
    <form className="check-form" noValidate onSubmit={(event) => { event.preventDefault(); send(readText(text)) }}>
      <label htmlFor="check">{words.label}</label>
      <div className="check-line">
        <input id="check" name="check" value={text} onChange={(event) => { setText(event.target.value); setProblem(null) }} placeholder={words.placeholder} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={300} aria-invalid={Boolean(problem)} aria-describedby={problem ? said : undefined} />
        <button type="submit" className="button button-solid">{words.send}<Arrow /></button>
      </div>
      {problem && <p id={said} className="check-problem" role="alert">{words.problems[problem]}</p>}
      <div className="check-more">
        {words.upload && (
          <label className="check-file">
            <input type="file" accept={APP_FILES.join(',')} onChange={pick} />
            <span>{words.upload}</span>
          </label>
        )}
        {children}
      </div>
      {words.note && <p className="check-note">{rich(words.note)}</p>}
    </form>
  )
}
