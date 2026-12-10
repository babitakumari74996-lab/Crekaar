export type PaymentHandoff = {
  razorpayOrderId: string;
  keyId: string;
  amount: number;
  currency: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
};

export type ActionState = {
  ok: boolean;
  message: string;
  reference?: string;
  errors?: Record<string, string>;
  redirectTo?: string;
  payment?: PaymentHandoff;
} | null;

export function fieldErrors(issues: { path: (string | number | symbol)[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}
