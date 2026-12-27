import { createMachine } from 'xstate'

// Every window of the wizard, and every way from one to the next. ReportWizard.jsx asks here before it moves, so what isn't here can't
// happen: an answer that comes after somebody went on is ignored. The drawing in docs/CHECK_FLOW.md is made from this, and
// checkFlow.test.js walks through all of it. Closing the window changes nothing here.
const signedOut = { SIGNED_OUT: 'enter' }

// How far node03 is with a check. The server says it with every look (vector/ownCheck.py), so each can follow each.
const LOOKS = { going: 'going', none: 'going', late: 'late', notRead: 'notRead', ready: 'ready', unfinished: 'ready' }
const look = Object.entries(LOOKS).map(([state, target]) => ({ guard: ({ event }) => event.state === state, target: `.${target}` }))

export const checkFlow = createMachine({
  id: 'check',
  initial: 'enter',
  on: { ASKED: '.plan' }, // a website or a file from the front page's input
  states: {
    plan: { on: { EMAIL: 'email', HAVE_CODE: 'enter', REOPENED: 'enter' } },
    email: { on: { START: 'check', REOPENED: 'enter' } },
    check: {
      initial: 'going',
      on: { LOOKED: look, CONFIRM_AGAIN: 'email', READ: 'reading', REOPENED: 'enter' },
      states: { going: {}, late: {}, notRead: {}, ready: {} },
    },
    enter: { on: { SEND: 'checking', READ: 'reading', SUMMARY: 'summary', PAID: 'paying' } },
    checking: { on: { REFUSED: 'enter', READ: 'reading' } },
    reading: { on: { SUMMARY: 'summary', FAILED: 'stopped', ...signedOut } },
    stopped: { on: { READ: 'reading', ...signedOut } },
    summary: { on: { REPORT: 'full', ...signedOut } },
    full: { on: { SUMMARY: 'summary', PAY: 'pay', ...signedOut } },
    pay: { on: { REPORT: 'full', SUMMARY: 'summary', ...signedOut } }, // Stripe's own page is in between: they come back with PAID
    paying: { on: { SUMMARY: 'summary', READ: 'reading', ...signedOut } },
  },
})
