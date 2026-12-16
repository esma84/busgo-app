import { Checkout } from "@/components/Checkout";
import { SiteHeader } from "@/components/SiteHeader";
import { Suspense } from "react";

export default function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ seats?: string }>;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <Suspense fallback={<p className="px-6 py-16 text-[#a1a1aa]">Özet hazırlanıyor...</p>}>
        <CheckoutLoader params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CheckoutLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ seats?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return <Checkout busId={id} seats={query.seats ?? ""} />;
}
