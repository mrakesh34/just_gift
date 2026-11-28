import crypto from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as createOrderRoute } from "@/app/api/orders/route";
import { POST as cashfreeCreateRoute } from "@/app/api/payments/cashfree/create/route";
import { POST as paymentFailRoute } from "@/app/api/payments/fail/route";
import { POST as onlineCreateRoute } from "@/app/api/payments/online/create/route";
import { POST as razorpayVerifyRoute } from "@/app/api/payments/razorpay/verify/route";
import { POST as cashfreeWebhookRoute } from "@/app/api/webhooks/cashfree/route";
import { POST as razorpayWebhookRoute } from "@/app/api/webhooks/razorpay/route";
import { POST as sandboxCompleteRoute } from "@/app/api/payments/sandbox/complete/route";
import { GET as trackingRoute } from "@/app/api/tracking/route";
import {
  expireLocalSandboxReservationsNow,
  getStoreRepository,
  resetLocalSandboxState,
  setLocalSandboxSkuStock,
} from "@/lib/database";
import { CashfreePaymentAdapter } from "@/lib/payments/cashfree";
import { reconcileOrderPaymentState } from "@/lib/payments/reconcile";

function validOrderBody(overrides: Record<string, unknown> = {}) {
  return {
    idempotencyKey: `idem_${crypto.randomUUID()}`,
    customer: {
      fullName: "Meera Nair",
      email: "meera.nair@example.in",
      phone: "9820198201",
    },
    shippingAddress: {
      fullName: "Meera Nair",
      line1: "18 Carter Road, Bandra West",
      line2: "",
      locality: "Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pinCode: "400050",
      landmark: "",
    },
    billingSameAsShipping: true,
    giftMessage: "Warm wishes",
    giftWrap: false,
    paymentMethod: "online",
    acceptedPolicies: true,
    items: [
      {
        productId: "prod_watch_titan_nt1802nl02",
        sku: "TITAN-NT1802NL02",
        quantity: 1,
      },
    ],
    ...overrides,
  };
}

describe("Orders, inventory concurrency, and security rules", () => {
  beforeEach(() => {
    resetLocalSandboxState();
    process.env.PAYMENT_ENV = "sandbox";
    process.env.ONLINE_PAYMENT_GATEWAY = "razorpay";
    process.env.COD_ENABLED = "true";
    process.env.CASHFREE_ENV = "sandbox";
    delete process.env.CASHFREE_APP_ID;
    delete process.env.CASHFREE_SECRET_KEY;
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.BREVO_API_KEY;
  });

  it("ignores any tampered client price and computes authoritative INR paise totals", async () => {
    const body = validOrderBody({
      // Even if a malicious client attempts to inject bogus totals, schema strips/ignores them
      grandTotalPaise: 100,
      subtotalPaise: 100,
    });
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify(body),
    });
    const res = await createOrderRoute(req);
    const json = (await res.json()) as {
      ok: boolean;
      order: { orderRef: string; grandTotalPaise: number; subtotalPaise: number };
      trackingToken: string;
    };
    expect(res.status).toBe(201);
    expect(json.ok).toBe(true);
    // Titan Workwear Hunter Green is ₹3,599 = 359900 paise (free shipping >= ₹2,500)
    expect(json.order.subtotalPaise).toBe(359900);
    expect(json.order.grandTotalPaise).toBe(359900);
  });

  it("rejects invalid SKUs cleanly", async () => {
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify(
        validOrderBody({
          items: [{ productId: "fake", sku: "NON-EXISTENT-SKU", quantity: 1 }],
        })
      ),
    });
    const res = await createOrderRoute(req);
    expect(res.status).toBe(400);
  });

  it("does not reserve stock or send reminder emails for unpaid online orders, and fails the order when payment fails", async () => {
    setLocalSandboxSkuStock("TITAN-NT1802NL02", 3);
    process.env.BREVO_API_KEY = "xkeysib-test-brevo-key";
    process.env.EMAIL_FROM = "Krishiv Enterprise <djdahibara@gmail.com>";

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ messageId: "<msg-paid>" }), { status: 201 }));

    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
        body: JSON.stringify(
          validOrderBody({
            items: [
              {
                productId: "prod_watch_titan_nt1802nl02",
                sku: "TITAN-NT1802NL02",
                quantity: 2,
              },
            ],
          })
        ),
      })
    );
    expect(orderRes.status).toBe(201);
    const { order, trackingToken } = await orderRes.json();

    // No payment reminder / reservation email sent on online order initiation
    expect(fetchSpy).not.toHaveBeenCalled();

    // Inventory is NOT reserved before payment completes
    const repo = getStoreRepository();
    let inv = await repo.getInventorySnapshot(["TITAN-NT1802NL02"]);
    expect(inv["TITAN-NT1802NL02"].reservedQuantity).toBe(0);
    expect(inv["TITAN-NT1802NL02"].available).toBe(3);

    // Initiate gateway session then mark payment failed
    const payRes = await onlineCreateRoute(
      new Request("http://localhost:3000/api/payments/online/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          idempotencyKey: "pay_fail_test_01",
        }),
      })
    );
    const payJson = await payRes.json();
    expect(payRes.status).toBe(200);

    const failRes = await paymentFailRoute(
      new Request("http://localhost:3000/api/payments/fail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          provider: payJson.session.provider,
          providerOrderId: payJson.session.providerOrderId,
          status: "failed",
          reason: "Card declined",
        }),
      })
    );
    const failJson = await failRes.json();
    expect(failRes.status).toBe(200);
    expect(failJson.status).toBe("failed");
    expect(failJson.order.orderStatus).toBe("failed");
    expect(failJson.order.paymentStatus).toBe("failed");
    expect(failJson.order.canCancel).toBe(false);

    // Stock remains untouched and no reminder/confirmation email was sent on failure
    inv = await repo.getInventorySnapshot(["TITAN-NT1802NL02"]);
    expect(inv["TITAN-NT1802NL02"].stockQuantity).toBe(3);
    expect(inv["TITAN-NT1802NL02"].available).toBe(3);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("prevents overselling under simultaneous COD checkout attempts", async () => {
    setLocalSandboxSkuStock("TITAN-NT1802NL02", 3);

    const makeCodReq = (qty: number, ip: string) =>
      createOrderRoute(
        new Request("http://localhost:3000/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
          body: JSON.stringify(
            validOrderBody({
              paymentMethod: "cod",
              items: [
                {
                  productId: "prod_watch_titan_nt1802nl02",
                  sku: "TITAN-NT1802NL02",
                  quantity: qty,
                },
              ],
            })
          ),
        })
      );

    const [res1, res2] = await Promise.all([makeCodReq(2, "10.0.0.4"), makeCodReq(2, "10.0.0.6")]);
    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const repo = getStoreRepository();
    const inv = await repo.getInventorySnapshot(["TITAN-NT1802NL02"]);
    expect(inv["TITAN-NT1802NL02"].available).toBe(1);
  });

  it("deduplicates duplicate order requests using idempotencyKey", async () => {
    const key = `idem_same_${crypto.randomUUID()}`;
    const req1 = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
      body: JSON.stringify(validOrderBody({ idempotencyKey: key })),
    });
    const req2 = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
      body: JSON.stringify(validOrderBody({ idempotencyKey: key })),
    });

    const r1 = await (await createOrderRoute(req1)).json();
    const r2 = await (await createOrderRoute(req2)).json();

    expect(r1.order.orderRef).toBe(r2.order.orderRef);
    expect(r2.createdNew).toBe(false);
  });
});

describe("Cashfree & Razorpay gateway verification, webhooks, COD, Brevo, and tracking security", () => {
  beforeEach(() => {
    resetLocalSandboxState();
    process.env.PAYMENT_ENV = "sandbox";
    process.env.ONLINE_PAYMENT_GATEWAY = "cashfree";
    process.env.COD_ENABLED = "true";
    process.env.CASHFREE_ENV = "sandbox";
    delete process.env.CASHFREE_APP_ID;
    delete process.env.CASHFREE_SECRET_KEY;
    delete process.env.CASHFREE_WEBHOOK_SECRET;
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
    delete process.env.BREVO_API_KEY;
  });

  it("confirms COD orders immediately, deducts stock, sends Brevo email, and blocks online payment initiation", async () => {
    setLocalSandboxSkuStock("TITAN-NT1802NL02", 5);
    process.env.BREVO_API_KEY = "xkeysib-test-brevo-key";
    process.env.EMAIL_FROM = "Krishiv Enterprise <djdahibara@gmail.com>";

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ messageId: "<msg-1>" }), { status: 201 }));

    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.9" },
        body: JSON.stringify(validOrderBody({ paymentMethod: "cod" })),
      })
    );
    const json = await orderRes.json();

    expect(orderRes.status).toBe(201);
    expect(json.order.paymentMethod).toBe("cod");
    expect(json.order.orderStatus).toBe("confirmed");
    expect(json.order.paymentStatus).toBe("unpaid");

    // Verify Brevo API called once with api-key header
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [brevoUrl, brevoInit] = fetchSpy.mock.calls[0];
    expect(brevoUrl).toBe("https://api.brevo.com/v3/smtp/email");
    expect((brevoInit?.headers as Record<string, string>)["api-key"]).toBe("xkeysib-test-brevo-key");
    fetchSpy.mockRestore();

    // Verify stock deducted immediately and not left as an expiring active reservation
    const repo = getStoreRepository();
    expireLocalSandboxReservationsNow();
    const inv = await repo.getInventorySnapshot(["TITAN-NT1802NL02"]);
    expect(inv["TITAN-NT1802NL02"].stockQuantity).toBe(4);
    expect(inv["TITAN-NT1802NL02"].available).toBe(4);
    expect(inv["TITAN-NT1802NL02"].unitsSold).toBe(1);

    // Online payment initiation on COD order must be rejected (409)
    const onlineRes = await onlineCreateRoute(
      new Request("http://localhost:3000/api/payments/online/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: json.order.orderRef,
          trackingToken: json.trackingToken,
          idempotencyKey: "pay_cod_block_01",
        }),
      })
    );
    expect(onlineRes.status).toBe(409);
  });

  it("processes single online gateway sandbox flow via /api/payments/online/create, prevents duplicate payment, and enforces tracking auth", async () => {
    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.1" },
        body: JSON.stringify(validOrderBody({ paymentMethod: "online" })),
      })
    );
    const { order, trackingToken } = await orderRes.json();

    const cfRes = await onlineCreateRoute(
      new Request("http://localhost:3000/api/payments/online/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          idempotencyKey: "pay_cf_12345678",
        }),
      })
    );
    const cfJson = await cfRes.json();
    expect(cfRes.status).toBe(200);
    expect(cfJson.session.isSimulated).toBe(true);

    // Complete payment via sandbox endpoint
    const completeRes = await sandboxCompleteRoute(
      new Request("http://localhost:3000/api/payments/sandbox/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          provider: "cashfree",
          providerOrderId: cfJson.session.providerOrderId,
          outcome: "paid",
        }),
      })
    );
    const completeJson = await completeRes.json();
    expect(completeJson.status).toBe("paid");
    expect(completeJson.order.orderStatus).toBe("confirmed");

    // Re-initiating payment on a paid order must be rejected (409)
    const retryRes = await cashfreeCreateRoute(
      new Request("http://localhost:3000/api/payments/cashfree/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          idempotencyKey: "pay_cf_retry_999",
        }),
      })
    );
    expect(retryRes.status).toBe(409);

    // Secure tracking: wrong email fails (404), valid token succeeds (200)
    const badTrack = await trackingRoute(
      new Request(
        `http://localhost:3000/api/tracking?order_ref=${order.orderRef}&email=stranger@example.com`
      )
    );
    expect(badTrack.status).toBe(404);

    const okTrack = await trackingRoute(
      new Request(
        `http://localhost:3000/api/tracking?order_ref=${order.orderRef}&token=${encodeURIComponent(trackingToken)}`
      )
    );
    expect(okTrack.status).toBe(200);
  });

  it("verifies Cashfree webhook HMAC-SHA256 Base64 signature, rejects tampering, and deduplicates", async () => {
    process.env.CASHFREE_APP_ID = "TEST_APP_ID";
    process.env.CASHFREE_SECRET_KEY = "cfsk_test_secret_123456";
    process.env.CASHFREE_WEBHOOK_SECRET = "cfsk_test_secret_123456";

    // Mock global fetch for Cashfree order creation
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          order_id: "CF_ORD_TEST_01",
          order_amount: 3599.0,
          order_currency: "INR",
          order_status: "ACTIVE",
          payment_session_id: "session_real_sandbox_123",
        }),
        { status: 200 }
      )
    );

    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.2" },
        body: JSON.stringify(validOrderBody({ paymentMethod: "online" })),
      })
    );
    const { order, trackingToken } = await orderRes.json();

    const cfRes = await cashfreeCreateRoute(
      new Request("http://localhost:3000/api/payments/cashfree/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          idempotencyKey: "pay_cf_real_01",
        }),
      })
    );
    const cfJson = await cfRes.json();
    expect(cfJson.session.isSimulated).toBe(false);
    expect(cfJson.session.providerOrderId).toBe("CF_ORD_TEST_01");
    fetchSpy.mockRestore();

    const webhookBody = JSON.stringify({
      type: "PAYMENT_SUCCESS_WEBHOOK",
      data: {
        order: { order_id: "CF_ORD_TEST_01", order_amount: 3599.0, order_currency: "INR" },
        payment: {
          cf_payment_id: "99887766",
          payment_status: "SUCCESS",
          payment_amount: 3599.0,
          payment_currency: "INR",
        },
      },
    });
    const ts = String(Date.now());
    const validSig = crypto
      .createHmac("sha256", process.env.CASHFREE_WEBHOOK_SECRET)
      .update(`${ts}${webhookBody}`, "utf8")
      .digest("base64");

    // Invalid signature rejected with 400
    const badWh = await cashfreeWebhookRoute(
      new Request("http://localhost:3000/api/webhooks/cashfree", {
        method: "POST",
        headers: {
          "x-webhook-timestamp": ts,
          "x-webhook-signature": "invalid_signature",
        },
        body: webhookBody,
      })
    );
    expect(badWh.status).toBe(400);

    // Valid signature reconciles order
    const okWh = await cashfreeWebhookRoute(
      new Request("http://localhost:3000/api/webhooks/cashfree", {
        method: "POST",
        headers: {
          "x-webhook-timestamp": ts,
          "x-webhook-signature": validSig,
          "x-idempotency-key": "cf_evt_001",
        },
        body: webhookBody,
      })
    );
    expect(okWh.status).toBe(200);

    const repo = getStoreRepository();
    const updatedOrder = await repo.getOrderByRef(order.orderRef);
    expect(updatedOrder?.paymentStatus).toBe("paid");

    // Duplicate delivery safely ignored
    const dupWh = await cashfreeWebhookRoute(
      new Request("http://localhost:3000/api/webhooks/cashfree", {
        method: "POST",
        headers: {
          "x-webhook-timestamp": ts,
          "x-webhook-signature": validSig,
          "x-idempotency-key": "cf_evt_001",
        },
        body: webhookBody,
      })
    );
    const dupJson = await dupWh.json();
    expect(dupJson.duplicate).toBe(true);
  });

  it("verifies Razorpay webhook signature, rejects amount/currency mismatches, and handles delayed webhook reconciliation", async () => {
    process.env.ONLINE_PAYMENT_GATEWAY = "razorpay";
    process.env.RAZORPAY_KEY_ID = "rzp_test_1234567890";
    process.env.RAZORPAY_KEY_SECRET = "rzp_secret_123456";
    process.env.RAZORPAY_WEBHOOK_SECRET = "rzp_wh_secret_123456";

    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.3" },
        body: JSON.stringify(validOrderBody({ paymentMethod: "online" })),
      })
    );
    const { order } = await orderRes.json();

    const repo = getStoreRepository();
    const stored = await repo.getOrderByRef(order.orderRef);
    expect(stored).not.toBeNull();

    // Register a Razorpay providerOrderId directly as created
    await repo.createOrReusePaymentAttempt({
      orderId: stored!.id,
      provider: "razorpay",
      providerOrderId: "order_rzp_test_001",
      paymentSessionId: null,
      amountPaise: stored!.grandTotalPaise,
      idempotencyKey: "pay_rzp_001",
      rawStatus: "created",
    });

    // Reject amount mismatch strictly
    await expect(
      reconcileOrderPaymentState({
        order: stored!,
        provider: "razorpay",
        providerOrderId: "order_rzp_test_001",
        providerPaymentId: "pay_tampered",
        state: "paid",
        amountPaise: 100, // tampered!
        currency: "INR",
        rawStatus: "captured",
      })
    ).rejects.toThrow(/AMOUNT_MISMATCH|does not match order total/i);

    // Reject currency mismatch strictly
    await expect(
      reconcileOrderPaymentState({
        order: stored!,
        provider: "razorpay",
        providerOrderId: "order_rzp_test_001",
        providerPaymentId: "pay_usd",
        state: "paid",
        amountPaise: stored!.grandTotalPaise,
        currency: "USD",
        rawStatus: "captured",
      })
    ).rejects.toThrow(/currency/i);

    // Valid Razorpay webhook settles delayed order
    const rzpBody = JSON.stringify({
      event: "order.paid",
      created_at: 1764180000,
      payload: {
        order: {
          entity: {
            id: "order_rzp_test_001",
            amount: 359900,
            currency: "INR",
            status: "paid",
          },
        },
        payment: {
          entity: {
            id: "pay_rzp_valid_001",
            order_id: "order_rzp_test_001",
            amount: 359900,
            currency: "INR",
            status: "captured",
          },
        },
      },
    });

    const rzpSig = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rzpBody, "utf8")
      .digest("hex");

    const okWh = await razorpayWebhookRoute(
      new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "x-razorpay-signature": rzpSig,
          "x-razorpay-event-id": "evt_rzp_001",
        },
        body: rzpBody,
      })
    );
    expect(okWh.status).toBe(200);

    const confirmed = await repo.getOrderByRef(order.orderRef);
    expect(confirmed?.paymentStatus).toBe("paid");
    expect(confirmed?.orderStatus).toBe("confirmed");

    // Ensure Cashfree adapter class cleanly instantiates
    expect(new CashfreePaymentAdapter().provider).toBe("cashfree");
  });

  it("supports explicit Razorpay choice alongside production Cashfree and returns 400 on signature mismatch", async () => {
    process.env.PAYMENT_ENV = "production";
    process.env.CASHFREE_ENV = "production";
    process.env.ONLINE_PAYMENT_GATEWAY = "cashfree";
    process.env.CASHFREE_APP_ID = "TEST_PROD_CF_APP";
    process.env.CASHFREE_SECRET_KEY = "cfsk_prod_test_secret";
    process.env.RAZORPAY_KEY_ID = "rzp_test_U5awZK94JC1ZZ2";
    process.env.RAZORPAY_KEY_SECRET = "dcTnZgcqXplzoyZeLkip0244";
    delete process.env.RAZORPAY_ENV;

    const orderRes = await createOrderRoute(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.1.99" },
        body: JSON.stringify(validOrderBody({ paymentMethod: "razorpay" })),
      })
    );
    expect(orderRes.status).toBe(201);
    const { order, trackingToken } = await orderRes.json();

    const repo = getStoreRepository();
    const stored = await repo.getOrderByRef(order.orderRef);
    expect(stored?.preferredGateway).toBe("razorpay");

    await repo.createOrReusePaymentAttempt({
      orderId: stored!.id,
      provider: "razorpay",
      providerOrderId: "order_rzp_dual_001",
      paymentSessionId: null,
      amountPaise: stored!.grandTotalPaise,
      idempotencyKey: "pay_rzp_dual_001",
      rawStatus: "created",
    });

    const badVerify = await razorpayVerifyRoute(
      new Request("http://localhost:3000/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          trackingToken,
          razorpayOrderId: "order_rzp_dual_001",
          razorpayPaymentId: "pay_rzp_tampered_001",
          razorpaySignature: "invalid_signature_hex",
        }),
      })
    );
    expect(badVerify.status).toBe(400);
    const badJson = await badVerify.json();
    expect(badJson.ok).toBe(false);
    expect(badJson.code).toBe("SIGNATURE_MISMATCH");

    const updated = await repo.getOrderByRef(order.orderRef);
    expect(updated?.paymentStatus).toBe("failed");
    expect(updated?.orderStatus).toBe("failed");
  });
});
