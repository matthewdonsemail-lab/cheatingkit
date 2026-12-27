// Every word on the breach-exposure report page.
export const page = {
  title: ['Did we', 'contact you?'],
  body: 'If we sent you a one-time code, use it here with your website to open your report. Only your company’s results are in it.',
  open: 'Open your report',
  resume: 'Back to your report',
  ask: 'Check with us',
  check: 'Check your exposure',
}

// The input on the front page.
export const ask = {
  label: 'Your website or work email',
  placeholder: 'example.com',
  send: 'Check my team',
  note: 'You pay only when the check is finished.',
  problems: {
    notASite: 'Enter your company’s website or your work email, like you@example.com.',
    personal: 'That’s a personal address. Use your work email or your company’s website.',
  },
}

// What happens after it (BreachKit issue 72). Until the server can do this, the wizard only shows the steps.
export const outline = {
  title: 'How your check works.',
  steps: [
    { short: 'Your company', name: 'Tell us your company', text: 'We only check the company you work for, never one person.' },
    { short: 'Your email', name: 'Confirm your work email', text: 'We send a code to your company’s domain. One of us confirms too.' },
    { short: 'Checking', name: 'We check your team', text: 'The work emails and usernames your team has published.' },
    { short: 'Payment', name: 'Pay', text: 'Only when the check is finished. Stripe takes the payment.' },
    { short: 'Results', name: 'Read your results', text: 'Who was found, where it leaked and what to do first.' },
  ],
  notYet: 'You can’t start a check here yet. Nothing was sent or kept.',
  code: 'We wrote to you?',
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
