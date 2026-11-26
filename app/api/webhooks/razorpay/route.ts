import { handleProviderWebhookRequest } from "@/lib/payments/route-helpers";

export async function POST(request: Request) {
  return handleProviderWebhookRequest(request, "razorpay");
}
