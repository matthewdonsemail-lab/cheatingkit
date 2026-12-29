import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import SaveCopy from './SaveCopy.jsx'

test('Save a copy opens a menu with a PDF and a web page, each a real link to its file', () => {
  const html = renderToStaticMarkup(<SaveCopy />)
  expect(html).toContain('<span>a copy</span>')
  expect(html).toContain('aria-controls="save-menu"')
  expect(html).toContain('href="/api/report?save=pdf" download="">PDF</a>')
  expect(html).toContain('href="/api/report?save=html" download="">Web page</a>')
  expect(html).toContain('Pick one to save it.')
  expect(html).not.toContain('PNG')
})
