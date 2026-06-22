import CheckoutPage from "@/components/checkout/CheckoutPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Secure Checkout | Aurora Clean Services Sydney",
  description: "Complete your details and proceed to secure checkout for your clean bookings.",
};

export default function CheckoutRoute() {
  return <CheckoutPage />;
}
