import { plans } from './reportCopy.js'

// What a plan costs today, as a number.
export const worth = (id, first) => {
  const plan = plans.find((one) => one.id === id)
  return plan ? { plan: id, currency: 'USD', value: Number((first && plan.first ? plan.first.price : plan.price).replace(/[^\d.]/g, '')) } : {}
}
