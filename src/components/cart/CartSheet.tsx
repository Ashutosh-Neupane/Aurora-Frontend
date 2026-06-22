"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, Loader2 } from "lucide-react";
import {
  Sheet,
  SheetCloseButton,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/useStore";
import { useCartStore, CartItem } from "@/store/useCartStore";

export default function CartSheet() {
  const { isCartOpen, closeCart } = useStore();
  const { cart, fetchCart, updateCartItem, removeFromCart, isLoading } = useCartStore();
  const [localNotes, setLocalNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isCartOpen) {
      fetchCart();
    }
  }, [isCartOpen, fetchCart]);

  useEffect(() => {
    // Sync local notes state with cart items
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
    <Sheet open={isCartOpen} onOpenChange={(open) => {
      if (!open) closeCart();
    }}>
      <SheetContent side="right" className="w-full sm:max-w-md bg-white flex flex-col h-full z-[1000] border-l border-gray-100 overflow-hidden">
        <SheetHeader className="flex flex-row items-center justify-between p-6 border-b border-gray-100">
          <div>
            <SheetTitle className="text-xl font-bold flex items-center gap-2 text-gray-900">
              <ShoppingBag className="h-5 w-5 text-[#018D43]" />
              Your Cart
            </SheetTitle>
            <SheetDescription className="text-xs text-gray-500">
              {cart.items.length === 0 ? "Empty" : `${cart.count} items in your cart`}
            </SheetDescription>
          </div>
          <SheetCloseButton />
        </SheetHeader>

        {/* Scrollable Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading && cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-[#018D43]" />
              <p className="text-sm text-gray-500">Loading cart...</p>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
              <div className="bg-gray-50 p-4 rounded-full">
                <ShoppingBag className="h-10 w-10 text-gray-300" />
              </div>
              <div>
                <p className="text-base font-semibold text-gray-800">Your cart is empty</p>
                <p className="text-xs text-gray-500 max-w-[200px] mx-auto mt-1">
                  Add some professional cleaning services or premium products.
                </p>
              </div>
              <Button
                onClick={closeCart}
                className="bg-[#018D43] text-white hover:bg-[#018D43]/90 font-bold px-6 py-2 rounded-full text-sm"
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.name} className="flex flex-col space-y-3 pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="flex items-start gap-4">
                  {/* Item Image */}
                  <div className="relative h-20 w-20 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0 bg-gray-50">
                    <Image
                      src={item.item_image || "/logo.png"}
                      alt={item.item_name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Item Main Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2">
                        {item.item_name}
                      </h4>
                      <button
                        onClick={() => removeFromCart(item.name)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600 uppercase tracking-wider">
                        {item.item_type}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity Selector */}
                      {item.item_type === "Product" ? (
                        <div className="flex items-center border border-gray-200 rounded-full bg-gray-50">
                          <button
                            onClick={() => handleQuantityChange(item, item.quantity - 1)}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3 text-gray-500" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item, item.quantity + 1)}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            <Plus className="h-3 w-3 text-gray-500" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500 font-medium">Qty: 1 (Fixed)</span>
                      )}

                      {/* Item Price & Subtotal */}
                      <div className="text-right">
                        <span className="text-sm font-bold text-gray-900">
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

                {/* Custom Notes for services */}
                {item.item_type === "Service" && (
                  <div className="mt-1 bg-gray-50 rounded-lg p-3">
                    <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">
                      Cleaning Instructions / Preferences
                    </label>
                    <textarea
                      value={localNotes[item.name] ?? ""}
                      onChange={(e) => handleNotesChange(item.name, e.target.value)}
                      onBlur={(e) => handleNotesBlur(item, e.target.value)}
                      placeholder="e.g. key/access details, focus areas, non-toxic products preference..."
                      rows={2}
                      className="w-full text-xs bg-white border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-[#018D43] resize-none"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <SheetFooter className="p-6 border-t border-gray-100 flex flex-col gap-4 mt-auto">
            <div className="flex justify-between items-center w-full">
              <span className="text-sm font-medium text-gray-500">Subtotal</span>
              <span className="text-xl font-bold text-gray-900">${cart.total.toFixed(2)}</span>
            </div>

            <div className="w-full space-y-2">
              <Link href="/checkout" className="block w-full" onClick={closeCart}>
                <Button className="w-full bg-[#018D43] text-white hover:bg-[#018D43]/90 font-bold py-3 rounded-full flex items-center justify-center gap-2 group transition-all">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <button
                onClick={closeCart}
                className="w-full text-center text-xs font-bold text-[#018D43] hover:underline py-1"
              >
                Continue Shopping
              </button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
