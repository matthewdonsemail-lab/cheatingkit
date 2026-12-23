// Every word on the breach-exposure report page.
export const page = {
  title: ['Did we', 'contact you?'],
  body: 'If we sent you a **one-time code**, use it here with your website to open your report. Only your company’s results are in it.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Check with us',
  check: 'Check your exposure',
}

// Two steps: give your details, then read your report. The check has already run, so there is no
// live "run" step as the cyber report has.
export const stages = ['Your details', 'Your report']

export const errors = {
  noMatch: 'That website and code don’t match. Check both against our message and try again.',
  used: 'This code has already been used. Reply to our message for a new one.',
  expired: 'This code is more than 30 days old. Reply to our message for a new one.',
  tooMany: 'That’s too many tries. Wait 15 minutes, then try again.',
  signIn: 'You were signed out after 30 minutes. Reply to our message for a new code.',
  offline: 'We couldn’t reach the server. Check your connection and try again.',
  failed: 'Something went wrong on our side. Try again.',
}
