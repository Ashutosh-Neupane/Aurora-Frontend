"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ArrowLeft, ShieldCheck, MapPin, Phone, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCartStore } from "@/store/useCartStore";
import { auroraCall } from "@/lib/aurora";
import DateTimePicker from "@/components/checkout/DateTimePicker";
import Link from "next/link";

const initialForm = {
  billing_name: "",
  billing_email: "",
  billing_phone: "",
  billing_address: "",
  service_address: "",
  preferred_date: "",
  preferred_time: "",
  notes: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, fetchCart, isLoading } = useCartStore();
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    if (!isLoading && cart.items.length === 0) {
      setRedirecting(true);
      toast.error("Your cart is empty");
      router.replace("/services");
    }
  }, [cart.items.length, isLoading, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (cart.items.length === 0) {
      toast.error("Your cart is empty");
      router.replace("/services");
      return;
    }

    // Basic date/time validation
    if (!form.preferred_date || !form.preferred_time) {
      toast.error("Please select a preferred date and time for service.");
      return;
    }

    setSubmitting(true);
    try {
      const origin = window.location.origin; // e.g. http://localhost:3000
      const result = await auroraCall<{
        stripe_session_id: string;
        publishable_key: string;
        sales_order: string;
        checkout_url: string;
      }>("create_checkout_session", {
        billing_name: form.billing_name,
        billing_email: form.billing_email,
        billing_phone: form.billing_phone,
        billing_address: form.billing_address,
        service_address: form.service_address,
        preferred_date: form.preferred_date,   // "YYYY-MM-DD"
        preferred_time: form.preferred_time,   // "HH:MM" or "HH:MM:SS"
        notes: form.notes || "",
        // Tell Stripe where to redirect after payment
        success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/cancelled`,
      });

      // Persist order name so the success page can display it
      localStorage.setItem("aurora_last_order", result.sales_order);

      if (!result.checkout_url) {
        throw new Error("No checkout URL returned from server. Please try again.");
      }

      toast.loading("Redirecting to Stripe secure checkout...", { id: "stripe-redirect" });

      // Navigate to Stripe's hosted checkout page.
      // Keep submitting=true so the button stays disabled until the page unloads.
      window.location.href = result.checkout_url;

      // Do NOT call setSubmitting(false) here — the page is navigating away.
      // The finally block below will still run synchronously in some browsers
      // before the navigation commits, so we guard with a flag.
      return;
    } catch (error: any) {
      console.error("[checkout]", error);
      toast.dismiss("stripe-redirect");
      toast.error(error.message || "Checkout failed. Please try again.");
      setSubmitting(false);
    }
    // Intentionally no finally block — success path must not reset submitting
  };

  if (redirecting || (isLoading && cart.items.length === 0)) {
    return (
      <main className="min-h-screen bg-gray-50 pt-28 pb-16 flex items-center justify-center">
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#018D43]" />
          <p className="text-gray-500 text-sm">Verifying checkout session...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#018D43] transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Cart
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
          {/* Checkout Form (Col 3/5) */}
          <section className="lg:col-span-3 rounded-3xl bg-white p-8 shadow-xl border border-gray-100 space-y-6">
            <div className="mb-6">
              <span className="inline-block text-[10px] font-extrabold text-[#018D43] bg-emerald-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2">
                Checkout Details
              </span>
              <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                Secure Booking
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Enter your details to finalize your booking. Payment is processed securely via Stripe.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Field label="Full Name" htmlFor="billing_name" icon={<User className="h-4 w-4 text-gray-400" />}>
                  <Input
                    id="billing_name"
                    value={form.billing_name}
                    onChange={(e) => setForm({ ...form, billing_name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </Field>
                <Field label="Email Address" htmlFor="billing_email" icon={<Mail className="h-4 w-4 text-gray-400" />}>
                  <Input
                    id="billing_email"
                    type="email"
                    value={form.billing_email}
                    onChange={(e) => setForm({ ...form, billing_email: e.target.value })}
                    placeholder="john@example.com"
                    required
                  />
                </Field>
                <Field label="Phone Number" htmlFor="billing_phone" icon={<Phone className="h-4 w-4 text-gray-400" />}>
                  <Input
                    id="billing_phone"
                    type="tel"
                    value={form.billing_phone}
                    onChange={(e) => setForm({ ...form, billing_phone: e.target.value })}
                    placeholder="0406 158 054"
                    required
                  />
                </Field>

                <div className="md:col-span-2">
                  <DateTimePicker
                    date={form.preferred_date}
                    time={form.preferred_time}
                    onDateChange={(value) =>
                      setForm({ ...form, preferred_date: value })
                    }
                    onTimeChange={(value) =>
                      setForm({ ...form, preferred_time: value })
                    }
                  />
                </div>
                <Field label="Billing Address" htmlFor="billing_address" className="md:col-span-2" icon={<MapPin className="h-4 w-4 text-gray-400" />}>
                  <Textarea
                    id="billing_address"
                    value={form.billing_address}
                    onChange={(e) => setForm({ ...form, billing_address: e.target.value })}
                    placeholder="Your billing address"
                    rows={2}
                    required
                  />
                </Field>

                <Field label="Service Address (Where cleaning takes place)" htmlFor="service_address" className="md:col-span-2" icon={<MapPin className="h-4 w-4 text-[#018D43]" />}>
                  <Textarea
                    id="service_address"
                    value={form.service_address}
                    onChange={(e) => setForm({ ...form, service_address: e.target.value })}
                    placeholder="Full address of premises to be cleaned"
                    rows={3}
                    required
                  />
                </Field>

                <Field label="Special instructions or entry details" htmlFor="notes" className="md:col-span-2">
                  <Textarea
                    id="notes"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="e.g. entry code, key box code, focus areas, parking availability..."
                    rows={2}
                  />
                </Field>
              </div>

              <Button
                type="submit"
                disabled={submitting || cart.items.length === 0}
                className="w-full rounded-full bg-[#018D43] py-4 text-base font-extrabold text-white hover:bg-[#007436] transition-all shadow-md flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-5 w-5" />
                    Redirect to Secure Stripe Checkout
                  </>
                )}
              </Button>
            </form>
          </section>

          {/* Sidebar Summary (Col 2/5) */}
          <aside className="lg:col-span-2 rounded-3xl bg-[#01301e] p-8 text-white shadow-2xl space-y-6">
            <div>
              <h2 className="text-xl font-bold">Booking Details</h2>
              <p className="mt-1 text-xs text-white/60">
                Review your services and products before redirect.
              </p>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {cart.items.map((item) => (
                <div key={item.name} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm line-clamp-2">{item.item_name}</h4>
                      <p className="text-xs text-white/60 mt-1">
                        {item.item_type} · {item.quantity} Unit(s)
                      </p>
                    </div>
                    <span className="font-extrabold text-sm flex-shrink-0">
                      ${(item.amount || item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <hr className="border-white/10" />

            <div className="space-y-3">
              <div className="flex justify-between text-xs text-white/60">
                <span>Subtotal</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-white/60">
                <span>Service Fee</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-base font-extrabold pt-2">
                <span>Grand Total</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-emerald-950/40 rounded-2xl p-4 border border-emerald-900 text-xs text-white/70 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span className="font-bold text-white">Stripe Secure Guarantee</span>
              </div>
              <p>
                We do not store your credit card details. Payments are processed end-to-end on Stripe&apos;s encrypted platforms.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  htmlFor,
  children,
  className = "",
  icon,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor} className="mb-2 text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
        {icon}
        {label}
      </Label>
      {children}
    </div>
  );
}
