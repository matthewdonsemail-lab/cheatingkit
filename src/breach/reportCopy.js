// Every word on the breach-exposure report page.
export const page = {
  title: ['Did we', 'contact you?'],
  body: 'If we sent you a code, use it here with your website to open your report, once one of us has confirmed who’s asking and who at your company allowed it. Only your company’s results are in it.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Check with us',
  check: 'Open your report',
}

// The input on the front page. It leads to CyberKit (components/handOver.js).
export const ask = {
  label: 'Your website or work email',
  placeholder: 'example.com',
  send: 'Check my team',
  note: '==Included free== in your CyberKit report, for a limited time only.',
  problems: {
    notASite: 'Enter your company’s website or your work email, like you@example.com.',
    personal: 'That’s a personal address. Use your work email or your company’s website.',
  },
}

// Two steps: give your details, then read your report. The check has already run, so there is no
// live "run" step as the cyber report has.
export const stages = ['Your details', 'Your report']

export const errors = {
  noMatch: 'That website and code don’t match. Check both against our message and try again.',
  expired: 'This code has run out. Reply to our message for a new one.',
  tooMany: 'That’s too many tries. Wait a while, then try again.',
  signIn: 'You were signed out after 30 minutes. Ask us for a new code to get back in.',
  notCleared: 'This report isn’t open to you any more. Talk to us to open it again.',
  offline: 'We couldn’t reach the server. Check your connection and try again.',
  failed: 'Something went wrong on our side. Try again.',
}
