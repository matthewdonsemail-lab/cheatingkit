import { shownPlans } from './reportCopy.js'

// What a plan costs today, as a number.
export const worth = (id, first, applied) => {
  const plan = shownPlans(first, applied).find((one) => one.id === id)
  return plan ? { plan: id, currency: 'USD', value: Number(plan.price.replace(/[^\d.]/g, '')) } : {}
}
