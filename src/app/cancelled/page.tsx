"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { XCircle, ShoppingBag, ArrowLeft, RefreshCw, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Metadata } from "next";

export default function CancelledPage() {
  return (
    <main className="min-h-screen bg-gray-50 pt-28 pb-16 flex items-center justify-center px-4">
      {/* Soft background blob */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-amber-50 rounded-full blur-3xl opacity-50" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative max-w-md w-full"
      >
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100">
          {/* Amber top bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 to-orange-400" />

          <div className="p-8 sm:p-12 space-y-7 text-center">
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
              className="mx-auto bg-amber-50 p-5 rounded-full w-max"
            >
              <XCircle className="h-14 w-14 text-amber-500" />
            </motion.div>

            {/* Copy */}
            <div className="space-y-3">
              <span className="inline-block text-[10px] font-extrabold text-amber-600 bg-amber-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Payment Cancelled
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                No worries — nothing was charged
              </h1>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                You cancelled the payment process. Your cart is still saved and ready whenever you are.
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 text-gray-200">
              <span className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-300 font-bold uppercase tracking-widest">What would you like to do?</span>
              <span className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <Link href="/checkout" className="w-full">
                <Button className="w-full bg-[#018D43] hover:bg-[#007436] text-white font-extrabold py-3 rounded-full flex items-center justify-center gap-2 shadow-sm transition-all">
                  <RefreshCw className="h-4 w-4" />
                  Try Checkout Again
                </Button>
              </Link>
              <Link href="/cart" className="w-full">
                <Button
                  variant="outline"
                  className="w-full font-extrabold py-3 rounded-full flex items-center justify-center gap-2 border-gray-200 hover:border-[#018D43] hover:text-[#018D43] transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  View My Cart
                </Button>
              </Link>
              <Link href="/contact" className="w-full">
                <Button
                  variant="ghost"
                  className="w-full font-bold text-gray-500 hover:text-gray-800 py-3 rounded-full flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  Contact Support
                </Button>
              </Link>
            </div>

            {/* Footer note */}
            <p className="text-xs text-gray-400 leading-relaxed">
              Having trouble? Email us at{" "}
              <a href="mailto:hello@auroraclean.com.au" className="text-[#018D43] font-bold hover:underline">
                hello@auroraclean.com.au
              </a>
            </p>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
