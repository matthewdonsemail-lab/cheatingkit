import { createMachine } from 'xstate'

// The windows of booking a call (MeetWizard.jsx), which opens on top of any other window and leaves that one as it was.
export const meetFlow = createMachine({
  id: 'meet',
  initial: 'about',
  states: {
    about: { on: { NEXT: 'pick' } },
    pick: { on: { BACK: 'about', EMAIL_WRONG: 'about', BOOKED: 'booked' } },
    booked: { on: { DONE: 'about' } },
  },
})

// BreachKit's own window (breach/ReportWizard.jsx): a code opens the report. A new check goes over to CyberKit (handOver.js).
export const breachFlow = createMachine({
  id: 'breach',
  initial: 'enter',
  states: {
    enter: { on: { SEND: 'checking', OPENED: 'full' } },
    checking: { on: { REFUSED: 'enter', OPENED: 'full', SIGNED_OUT: 'enter' } },
    full: { on: { SIGNED_OUT: 'enter' } },
  },
})
