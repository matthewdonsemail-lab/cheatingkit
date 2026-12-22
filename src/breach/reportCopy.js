// Every word on the breach-exposure report page.
export const page = {
  title: ['Did we', 'contact you?'],
  body: 'Then we found some of your team **exposed in a known data breach**. Open your report with your website and the code in our message.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Check with us',
}

// Two steps: give your details, then read your report. The exposure is already found, so there is no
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
