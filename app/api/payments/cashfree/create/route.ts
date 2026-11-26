import { handleGatewayCreateOrderRequest } from "@/lib/payments/route-helpers";

export async function POST(request: Request) {
  return handleGatewayCreateOrderRequest(request, "cashfree");
}
