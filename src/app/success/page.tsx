"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Loader2,
  Calendar,
  MapPin,
  FileText,
  ArrowRight,
  Phone,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/useCartStore";
import { auroraCall } from "@/lib/aurora";

interface OrderItem {
  item_code: string;
  item_name: string;
  qty: number;
  rate: number;
  amount: number;
  aurora_item_type: string;
}

interface OrderDetail {
  name: string;
  status: string;
  transaction_date: string;
  customer: string;
  grand_total: number;
  aurora_payment_status: string;
  aurora_billing_phone: string;
  aurora_service_address: string;
  aurora_preferred_date: string;
  aurora_preferred_time: string;
  aurora_notes: string;
  items: OrderItem[];
}

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-AU", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatTime(timeStr: string) {
  if (!timeStr) return "—";
  try {
    const [h, m] = timeStr.split(":").map(Number);
    return new Date(0, 0, 0, h, m).toLocaleTimeString("en-AU", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return timeStr;
  }
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { fetchCart } = useCartStore();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrder() {
      const salesOrderName = localStorage.getItem("aurora_last_order");
      if (!salesOrderName) {
        setError("No recent order found. If you completed payment, you will receive a confirmation email shortly.");
        setLoading(false);
        return;
      }
      try {
        const data = await auroraCall<OrderDetail>("get_order", {
          sales_order_name: salesOrderName,
        });
        setOrder(data);
        localStorage.removeItem("aurora_last_order");
        await fetchCart();
      } catch (err: any) {
        setError(err.message || "Could not fetch order details.");
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [fetchCart]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-[#018D43]" />
        <p className="text-gray-500 text-sm">Confirming your booking...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto text-center space-y-6"
      >
        <div className="bg-white rounded-3xl p-10 shadow-xl border border-gray-100 space-y-6">
          <div className="mx-auto bg-emerald-50 p-5 rounded-full w-max">
            <CheckCircle2 className="h-14 w-14 text-[#018D43]" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Payment Received</h1>
            <p className="text-gray-500 text-sm mt-3 leading-relaxed">
              {error ?? "Your booking is being processed. A confirmation email will be sent shortly."}
            </p>
          </div>
          <Link href="/">
            <Button className="w-full bg-[#018D43] hover:bg-[#007436] text-white rounded-full py-3 font-bold">
              Back to Homepage
            </Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  const isPaid = order.aurora_payment_status === "Paid";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Hero confirmation card */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100">
        {/* Green top bar */}
        <div className="h-2 w-full bg-gradient-to-r from-[#018D43] to-emerald-400" />

        <div className="p-8 sm:p-12 text-center space-y-5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
            className="mx-auto bg-emerald-50 p-5 rounded-full w-max"
          >
            <CheckCircle2 className="h-16 w-16 text-[#018D43]" />
          </motion.div>

          <div className="space-y-2">
            <span className="inline-block text-[10px] font-extrabold text-[#018D43] bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
              Booking Confirmed
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
              Thank you for booking!
            </h1>
            <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
              Your clean is scheduled. A confirmation email has been sent to your inbox.
            </p>
          </div>

          {/* Order & payment status pills */}
          <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-gray-50 rounded-2xl p-4 border border-gray-100">
            <div className="text-center">
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                Order Reference
              </span>
              <span className="font-extrabold text-sm text-gray-800">{order.name}</span>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="text-center">
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                Payment
              </span>
              <span
                className={`inline-block px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  isPaid
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {order.aurora_payment_status}
              </span>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="text-center">
              <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                Total Paid
              </span>
              <span className="font-extrabold text-sm text-[#018D43]">
                ${order.grand_total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Schedule */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 space-y-5">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
            <Calendar className="h-5 w-5 text-[#018D43]" />
            Service Schedule
          </h3>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-[#018D43] mt-0.5 shrink-0" />
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Date</span>
                <span className="font-semibold text-gray-800">{formatDate(order.aurora_preferred_date)}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-[#018D43] mt-0.5 shrink-0" />
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Time</span>
                <span className="font-semibold text-gray-800">{formatTime(order.aurora_preferred_time)}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#018D43] mt-0.5 shrink-0" />
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Service Address</span>
                <span className="font-semibold text-gray-800 leading-relaxed">{order.aurora_service_address}</span>
              </div>
            </div>
            {order.aurora_billing_phone && (
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#018D43] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Phone</span>
                  <span className="font-semibold text-gray-800">{order.aurora_billing_phone}</span>
                </div>
              </div>
            )}
            {order.aurora_notes && (
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-xs text-gray-600 leading-relaxed">
                <span className="block font-bold text-gray-400 uppercase tracking-wider mb-1">Instructions</span>
                {order.aurora_notes}
              </div>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 flex flex-col">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
            <FileText className="h-5 w-5 text-[#018D43]" />
            Items Booked
          </h3>
          <div className="flex-1 space-y-3 max-h-52 overflow-y-auto pr-1">
            {order.items.map((item) => (
              <div
                key={item.item_code}
                className="flex justify-between items-start gap-4 py-2 border-b border-gray-50 last:border-0"
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm text-gray-800 leading-snug">{item.item_name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-extrabold text-[#018D43] bg-emerald-50 px-2 py-0.5 rounded uppercase">
                      {item.aurora_item_type}
                    </span>
                    <span className="text-xs text-gray-400">× {item.qty}</span>
                  </div>
                </div>
                <span className="font-bold text-sm text-gray-900 shrink-0">
                  ${item.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-sm font-bold text-gray-500">Grand Total</span>
            <span className="text-xl font-extrabold text-[#018D43]">${order.grand_total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* What's next */}
      <div className="bg-[#01301e] rounded-3xl p-6 sm:p-8 text-white space-y-4">
        <h3 className="font-extrabold text-lg">What happens next?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          {[
            { step: "1", title: "Email confirmation", desc: "Check your inbox for a full booking receipt." },
            { step: "2", title: "We prepare your team", desc: "Our cleaners are assigned and briefed on your instructions." },
            { step: "3", title: "Day of service", desc: "Your team arrives on time and gets to work." },
          ].map(({ step, title, desc }) => (
            <div key={step} className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-1">
              <span className="text-[#018D43] font-extrabold text-lg">{step}</span>
              <p className="font-bold text-white">{title}</p>
              <p className="text-white/60 text-xs leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center pb-4">
        <Link href="/">
          <Button className="bg-[#018D43] hover:bg-[#007436] text-white rounded-full px-10 py-3.5 font-extrabold shadow-md inline-flex items-center gap-2">
            Back to Homepage
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-gray-50 pt-28 pb-16 px-4">
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-[#018D43]" />
            <p className="text-gray-500 text-sm">Loading your confirmation...</p>
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </main>
  );
}
