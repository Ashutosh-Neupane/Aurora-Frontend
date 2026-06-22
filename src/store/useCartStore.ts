import { create } from "zustand";
import { auroraCall } from "@/lib/aurora";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types — mirror the Aurora API response shapes exactly
// ---------------------------------------------------------------------------
export interface CartItem {
  name: string;          // unique line-item ID used for update / remove calls
  item_type: "Product" | "Service";
  item_id: string;       // item_code / slug
  item_name: string;
  item_image: string;
  price: number;
  quantity: number;
  amount: number;        // price × quantity (computed server-side)
  custom_notes: string;
  created_at?: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
  count: number;
}

const EMPTY_CART: Cart = { items: [], total: 0, count: 0 };

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------
interface CartStore {
  cart: Cart;
  isLoading: boolean;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;

  fetchCart: () => Promise<void>;

  /** Add a service or product. item_code = item_code for products, slug for services. */
  addToCart: (params: {
    item_code: string;
    quantity?: number;
    custom_notes?: string;
  }) => Promise<void>;

  /** Update quantity and/or notes on an existing line item. quantity=0 removes it. */
  updateCartItem: (
    cart_item_name: string,
    quantity?: number,
    custom_notes?: string
  ) => Promise<void>;

  removeFromCart: (cart_item_name: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Store implementation
// ---------------------------------------------------------------------------
export const useCartStore = create<CartStore>((set, get) => ({
  cart: EMPTY_CART,
  isLoading: false,
  isCartOpen: false,

  setCartOpen: (open) => set({ isCartOpen: open }),

  // ── reads ─────────────────────────────────────────────────────────────────
  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const data = await auroraCall<Cart>("get_cart");
      set({ cart: data ?? EMPTY_CART });
    } catch (err) {
      console.error("[cart] fetchCart failed:", err);
      // Keep existing cart state on network failure — don't wipe it
    } finally {
      set({ isLoading: false });
    }
  },

  // ── writes — every mutation returns the full updated cart ─────────────────
  addToCart: async ({ item_code, quantity = 1, custom_notes = "" }) => {
    try {
      const updated = await auroraCall<Cart>("add_to_cart", {
        item_code,
        quantity,
        custom_notes,
      });
      set({ cart: updated ?? EMPTY_CART, isCartOpen: true });
      toast.success("Added to cart");
    } catch (err: any) {
      console.error("[cart] addToCart failed:", err);
      toast.error(err.message ?? "Failed to add to cart");
      throw err; // re-throw so AddToCartButton can show its own loading state
    }
  },

  updateCartItem: async (cart_item_name, quantity, custom_notes) => {
    try {
      const updated = await auroraCall<Cart>("update_cart_item", {
        cart_item_name,
        ...(quantity !== undefined && { quantity }),
        ...(custom_notes !== undefined && { custom_notes }),
      });
      set({ cart: updated ?? EMPTY_CART });
    } catch (err: any) {
      console.error("[cart] updateCartItem failed:", err);
      toast.error(err.message ?? "Failed to update item");
      throw err;
    }
  },

  removeFromCart: async (cart_item_name) => {
    try {
      const updated = await auroraCall<Cart>("remove_from_cart", {
        cart_item_name,
      });
      set({ cart: updated ?? EMPTY_CART });
      toast.success("Removed from cart");
    } catch (err: any) {
      console.error("[cart] removeFromCart failed:", err);
      toast.error(err.message ?? "Failed to remove item");
      throw err;
    }
  },

  clearCart: async () => {
    try {
      const updated = await auroraCall<Cart>("clear_cart");
      set({ cart: updated ?? EMPTY_CART });
    } catch (err: any) {
      console.error("[cart] clearCart failed:", err);
      toast.error(err.message ?? "Failed to clear cart");
      throw err;
    }
  },
}));
