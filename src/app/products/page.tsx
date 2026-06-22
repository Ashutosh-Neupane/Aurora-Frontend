import ProductsHero from "@/components/products/ProductsHero";
import ProductsList, { Product } from "@/components/products/ProductsList";
import WhyOurProducts from "@/components/products/WhyOurProducts";
import HowToOrder from "@/components/products/HowToOrder";
import { Metadata } from "next";
import { auroraCall } from "@/lib/aurora";

export const metadata: Metadata = {
  title: "Premium Products | Aurora Clean Services Sydney",
  description: "Browse our commercial hygiene products including premium antibacterial wipes and mounted dispensers.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  let products: Product[] = [];
  try {
    const res = await auroraCall<{ products: Product[] }>("get_products");
    if (res && res.products) {
      products = res.products;
    }
  } catch (err) {
    console.error("Failed to fetch products server-side:", err);
  }

  return (
    <main className="mt-20">
      <ProductsHero />
      <ProductsList initialProducts={products} />
      <WhyOurProducts />
      <HowToOrder />
    </main>
  );
}
