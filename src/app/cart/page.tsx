"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, Loader2, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore, CartItem } from "@/store/useCartStore";

export default function CartPage() {
  const { cart, fetchCart, updateCartItem, removeFromCart, clearCart, isLoading } = useCartStore();
  const [localNotes, setLocalNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    const notes: Record<string, string> = {};
    cart.items.forEach((item) => {
      notes[item.name] = item.custom_notes || "";
    });
    setLocalNotes(notes);
  }, [cart.items]);

  const handleNotesChange = (name: string, value: string) => {
    setLocalNotes((prev) => ({ ...prev, [name]: value }));
  };

  const handleNotesBlur = async (item: CartItem, value: string) => {
    if (item.custom_notes === value) return;
    try {
      await updateCartItem(item.name, item.quantity, value);
      toast.success("Notes saved");
    } catch (err: any) {
      toast.error(err.message || "Failed to update notes");
    }
  };

  const handleQuantityChange = async (item: CartItem, newQty: number) => {
    if (newQty < 1) return;
    try {
      await updateCartItem(item.name, newQty, item.custom_notes);
    } catch (err: any) {
      toast.error(err.message || "Failed to update quantity");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
              <ShoppingBag className="h-8 w-8 text-[#018D43]" />
              Shopping Cart
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Review your cleaning services and equipment before checkout.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/services">
              <Button variant="outline" className="rounded-full font-bold flex items-center gap-2 text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4" />
                Add More Services
              </Button>
            </Link>
            {cart.items.length > 0 && (
              <Button
                variant="ghost"
                onClick={clearCart}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full font-bold"
              >
                Clear Cart
              </Button>
            )}
          </div>
        </div>

        {/* Content section */}
        {isLoading && cart.items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 shadow-xl border border-gray-100 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-[#018D43]" />
            <p className="text-gray-500 text-sm">Loading your cart items...</p>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 shadow-xl border border-gray-100 flex flex-col items-center justify-center text-center space-y-6">
            <div className="bg-emerald-50 p-6 rounded-full">
              <ShoppingBag className="h-16 w-16 text-[#018D43]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Your Shopping Cart is Empty</h2>
              <p className="text-gray-500 text-sm max-w-sm mx-auto mt-2">
                It looks like you haven&apos;t added any services or products yet. Let&apos;s clean that up!
              </p>
            </div>
            <div className="flex gap-4">
              <Link href="/services">
                <Button className="bg-[#018D43] text-white hover:bg-[#018D43]/90 font-bold px-8 py-3 rounded-full shadow-md">
                  View Services
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" className="font-bold px-8 py-3 rounded-full">
                  Browse Products
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* List of items (Col 2/3) */}
            <div className="lg:col-span-2 space-y-6">
              {cart.items.map((item) => (
                <div
                  key={item.name}
                  className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-all flex flex-col space-y-4"
                >
                  <div className="flex gap-4">
                    {/* Item Image */}
                    <div className="relative h-24 w-24 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                      <Image
                        src={item.item_image || "/logo.png"}
                        alt={item.item_name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Item Main Detail */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="inline-block text-[10px] font-extrabold text-[#018D43] bg-emerald-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1">
                            {item.item_type}
                          </span>
                          <h3 className="text-base font-extrabold text-gray-900 leading-snug line-clamp-2">
                            {item.item_name}
                          </h3>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.name)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1"
                          title="Remove item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        {/* Qty edit */}
                        {item.item_type === "Product" ? (
                          <div className="flex items-center border border-gray-200 rounded-full bg-gray-50 p-1">
                            <button
                              onClick={() => handleQuantityChange(item, item.quantity - 1)}
                              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-4 w-4 text-gray-500" />
                            </button>
                            <span className="w-10 text-center text-sm font-bold text-gray-800">{item.quantity}</span>
                            <button
                              onClick={() => handleQuantityChange(item, item.quantity + 1)}
                              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                            >
                              <Plus className="h-4 w-4 text-gray-500" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500 font-bold bg-gray-100 px-3 py-1 rounded-full">
                            Qty: 1 (Fixed)
                          </span>
                        )}

                        {/* Price & Amount */}
                        <div className="text-right">
                          <span className="text-base font-extrabold text-gray-900">
                            ${(item.amount || item.price * item.quantity).toFixed(2)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="block text-[10px] text-gray-400">
                              ${item.price.toFixed(2)} each
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Custom Notes / Cleaning Instructions */}
                  {item.item_type === "Service" && (
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                        Specific Cleaning Instructions / Preferences
                      </label>
                      <textarea
                        value={localNotes[item.name] ?? ""}
                        onChange={(e) => handleNotesChange(item.name, e.target.value)}
                        onBlur={(e) => handleNotesBlur(item, e.target.value)}
                        placeholder="e.g. key box code, focus areas, avoid strong chemicals, preferred cleaning sequence..."
                        rows={3}
                        className="w-full text-sm bg-white border border-gray-200 rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-[#018D43] resize-y"
                      />
                      <p className="text-[10px] text-gray-400 mt-1">
                        Instructions are saved automatically when you click outside the text area.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Checkout Summary (Col 1/3) */}
            <div className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 space-y-6">
              <h2 className="text-lg font-bold text-gray-900 pb-4 border-b border-gray-100">
                Order Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal ({cart.count} items)</span>
                  <span>${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Delivery / Service Fee</span>
                  <span className="text-emerald-600 font-medium">Free</span>
                </div>
                <hr className="border-gray-100" />
                <div className="flex justify-between text-base font-extrabold text-gray-900">
                  <span>Estimated Total</span>
                  <span>${cart.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/checkout">
                  <Button className="w-full bg-[#018D43] text-white hover:bg-[#018D43]/90 font-bold py-4 rounded-full flex items-center justify-center gap-2 group transition-all shadow-md">
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link href="/services" className="block text-center text-xs font-bold text-[#018D43] hover:underline mt-4">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
