"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/useCartStore";

type AddToCartButtonProps = {
  /** item_code for products; slug for services — passed directly to the API */
  itemCode: string;
  quantity?: number;
  notes?: string;
  className?: string;
  label?: string;
};

export default function AddToCartButton({
  itemCode,
  quantity = 1,
  notes = "",
  className = "",
  label = "Add to Cart",
}: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false);
  const { addToCart } = useCartStore();

  const handleClick = async () => {
    setLoading(true);
    try {
      await addToCart({
        item_code: itemCode,
        quantity,
        custom_notes: notes,
      });
      // cart drawer opens automatically inside addToCart on success
    } catch {
      // error toast already shown inside the store
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      disabled={loading}
      onClick={handleClick}
      className={
        className ||
        "bg-[#018D43] text-white hover:bg-[#007436] flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-bold transition-all"
      }
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <ShoppingCart className="h-4 w-4" />
      )}
      {label}
    </Button>
  );
}
