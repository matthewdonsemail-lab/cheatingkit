import accel from './accel.svg'
import greylock from './greylock.svg'
import ivp from './ivp.svg'
import menlo from './menloVentures.svg'
import usv from './usv.svg'
import yc from './yCombinator.svg'

// Each redrawn in dots from the logo on the fund's own website. Drawn at two pixels a dot, so keep them at their own size.
export const logos = { Accel: accel, Greylock: greylock, 'Menlo Ventures': menlo, IVP: ivp, USV: usv, 'Y Combinator': yc }
// Funds behind companies CyberKit found problems in: [the logo, a name beside it when the logo has none].
export const funds = [['Accel'], ['Greylock', 'Greylock'], ['IVP'], ['USV'], ['Y Combinator', 'Y Combinator'], ['Menlo Ventures', 'Menlo Ventures']]
// It says who backs the companies, not that a fund works with us. From the database on 27 December 2026.
export const proof = { label: 'We found problems in companies backed by', funds }
