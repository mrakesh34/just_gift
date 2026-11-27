import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  ProfileClient,
  type ProfileOrderItem,
} from "@/components/profile/ProfileClient";
import { getSessionUser } from "@/lib/auth/session";
import { getStoreRepository } from "@/lib/database";
import { toSanitizedPublicOrder } from "@/lib/orders";
import { createOrderAccessToken } from "@/lib/orders/tokens";

export const metadata: Metadata = {
  title: "My Profile, Order Tracking & History",
  description: "Manage your saved details, track orders, and view or cancel order history.",
  robots: { index: false, follow: false },
};

async function ProfileServerContent() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/profile");
  }

  const repo = getStoreRepository();
  const rawOrders = await repo.getOrdersForUser(user.id, user.email);
  const initialOrders: ProfileOrderItem[] = rawOrders.map((order) => ({
    ...toSanitizedPublicOrder(order),
    trackingToken: createOrderAccessToken(order.orderRef, order.customerEmail),
  }));

  return <ProfileClient initialUser={user} initialOrders={initialOrders} />;
}

export default function ProfilePage() {
  return (
    <div className="min-h-[70vh] bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Customer Account
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1C1B19]">
            My Profile &amp; Order History
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="h-96 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
          }
        >
          <ProfileServerContent />
        </Suspense>
      </div>
    </div>
  );
}
