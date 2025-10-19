export function calculateLoanPayment(amount, rate, months) {
  const monthlyRate = rate / 100 / 12;
  if (!monthlyRate) return amount / months;
  const payment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  return Math.round(payment);
}
