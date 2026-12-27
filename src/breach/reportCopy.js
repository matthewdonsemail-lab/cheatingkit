// Every word on the breach-exposure report page.
export const page = {
  title: ['Did we', 'contact you?'],
  body: 'If we sent you a code, use it here with your website to open your report. Only your company’s results are in it.',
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
  note: '==Included free== in your CyberKit report, for a limited time only.',
  problems: {
    notASite: 'Enter your company’s website or your work email, like you@example.com.',
    personal: 'That’s a personal address. Use your work email or your company’s website.',
  },
}

// What happens after it (BreachKit issue 73). Where the server can't do this, the wizard only shows the steps.
export const outline = {
  title: 'How your check works.',
  steps: [
    { short: 'Your company', name: 'Tell us your company', text: 'We only check the company you work for, never one person.' },
    { short: 'Your email', name: 'Confirm your work email', text: 'We send a code to an address on your company’s domain.' },
    { short: 'Checking', name: 'We check your team', text: 'The work emails and usernames your team has published.' },
    { short: 'Results', name: 'Read your results', text: 'Who was found, where it leaked and what to do first.' },
  ],
  notYet: 'You can’t start a check here yet. Nothing was sent or kept.',
  code: 'I have a code',
  next: 'Confirm my email',
}

// Its second step.
export const emailStep = {
  title: 'Confirm your work email.',
  email: 'Your work email',
  why: 'Only somebody at the company gets to see its report. We send a code to an address on your company’s domain.',
  send: 'Send me a code',
  sent: ({ email, minutes }) => `We sent a code to ${email}. It works once, for ${minutes} minutes.`,
  code: 'Code from the email',
  check: 'Confirm',
  again: 'Use another address',
  busy: 'One moment',
  confirmed: 'Confirmed',
  notYet: 'Your email is confirmed. The check itself can’t start here yet. Talk to us to go on.',
  goOn: 'Your email is confirmed. Now we can check your team.',
  go: 'Start my free check',
}

// Its third step. The parts are the server's (vector/ownCheck.py), in order.
export const checkStep = {
  title: 'We’re checking your team.',
  titleReady: 'Your report is ready.',
  going: 'You can close this page. To come back, enter your website and confirm your email again.',
  ready: 'It shows who was found, where it leaked and what to do first.',
  unfinished: 'We couldn’t finish every part of this check. Your report says which, and shows what we did find.',
  late: 'This is taking longer than it should. Your website may not let us read it.',
  parts: [
    { name: 'Your website', text: 'We read the work emails and usernames your team has published.' },
    { name: 'Known breaches', text: 'We look them up in our own data.' },
    { name: 'Your report', text: 'We put who was found in order.' },
  ],
  over: 'Done',
  open: 'Open my report',
  again: 'Try again',
}

// The code they get with it, to come back with.
export const comeBack = {
  title: 'Keep this code.',
  why: 'It opens your report again, without another check.',
  label: 'Your code to come back',
  text: ({ until }) => `Use “Open your report” with your website and this code. It works until ${until}.`,
  go: 'Read my report',
}

// Two steps: give your details, then read your report. The check has already run, so there is no
// live "run" step as the cyber report has.
export const stages = ['Your details', 'Your report']

export const errors = {
  noMatch: 'That website and code don’t match. Check both against our message and try again.',
  expired: 'This code has run out. Check your team again on our front page, or reply to our message for a new one.',
  tooMany: 'That’s too many tries. Wait a while, then try again.',
  signIn: 'You were signed out after 30 minutes. Use your code again to get back in.',
  notCleared: 'This report isn’t open to you any more. Confirm your work email again, or talk to us.',
  emailWrong: 'That doesn’t look like an email address. Check it and try again.',
  emailPersonal: 'Anybody can get an address there. Use your work email.',
  emailElsewhere: 'That address isn’t on your company’s domain. Use one that is, or talk to us.',
  emailNoMail: 'That domain doesn’t take email. Check the address and try again.',
  mailUnavailable: 'We couldn’t send the email just now. Try again in a minute.',
  codeWrong: 'That’s not the code. Check the newest email from us.',
  codeOver: 'That code is over. Ask for a new one.',
  notASite: 'Enter your company’s website, like example.com.',
  confirmFirst: 'Your confirmation ran out after 30 minutes. Enter your website and confirm your email again.',
  notReady: 'Your report isn’t ready yet. Wait a moment, then try again.',
  askUs: 'We can’t check this company from here. Talk to us and we’ll look at it together.',
  offline: 'We couldn’t reach the server. Check your connection and try again.',
  failed: 'Something went wrong on our side. Try again.',
}
