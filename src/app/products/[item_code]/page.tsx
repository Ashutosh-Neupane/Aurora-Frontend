import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Shield, Truck } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { auroraCall } from "@/lib/aurora";

interface Product {
  item_code: string;
  item_name: string;
  price: number;
  image: string;
  short_description: string;
  category: string;
}

const FALLBACK_PRODUCTS: Product[] = [
  {
    item_code: "premium-embossed-antibacterial-wipes-4-x-1200-carton",
    item_name: "Premium Embossed Antibacterial Wipes 4 x 1200 (Carton)",
    price: 89.99,
    short_description:
      "Our Premium Embossed Antibacterial Wipes are the most top quality economical Wipes option, using recycled woodpulp.",
    image: "/images/Products/wipes.jpeg",
    category: "Wipes",
  },
  {
    item_code: "antibacterial-wipes-dispenser-wall-mounted",
    item_name: "Antibacterial Wipes Dispenser – Wall Mounted Silicone Nozzle Dispenser",
    price: 39.99,
    short_description:
      "New Silicone Nozzle Wall Mounted Dispenser – A modern design with a matte finish.",
    image: "/images/Products/2.png",
    category: "Dispensers",
  },
  {
    item_code: "antibacterial-wipes-dispenser-bin-stainless-steel",
    item_name: "Antibacterial Wipes Dispenser + Bin – Freestanding Stainless Steel",
    price: 179.99,
    short_description: "Our premium wipes dispenser. A functional solution for when you have limited wallspace. Inbuilt waste bin below Wipes Low maintenance – Minimal movingparts",
    image: "/images/Products/product-03.png",
    category: "Dispensers",
  },
  {
    item_code: "antibacterial-wipes-dispenser-bin-matte-black",
    item_name: "Antibacterial Wipes Dispenser + Bin (Matt Black Powder Coated)",
    price: 179.99,
    short_description: "Our premium Matte Black wipes dispenser. A functional solution for when you have limited wallspace.Powder Coated a ultimate durability Sleek Black Look.",
    image: "/images/Products/black_dispenser.jpeg",
    category: "Dispensers",
  },
];

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ item_code: string }>;
}) {
  const { item_code } = await params;
  let product: Product | null = null;

  try {
    const data = await auroraCall<Product>("get_product", { item_code });
    if (data && data.item_code) {
      product = data;
    }
  } catch (err) {
    console.warn(`Failed to fetch product ${item_code} from backend, searching local data:`, err);
  }

  // Fallback lookup
  if (!product) {
    product = FALLBACK_PRODUCTS.find((p) => p.item_code === item_code) || null;
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#018D43] transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 p-6 sm:p-10 md:p-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            {/* Image Section */}
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
              <Image
                src={product.image}
                alt={product.item_name}
                fill
                className="object-cover"
                sizes="(max-w-768px) 100vw, 50vw"
                priority
              />
            </div>

            {/* Info Section */}
            <div className="flex flex-col justify-between h-full">
              <div>
                <span className="inline-block text-xs font-extrabold text-[#018D43] bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider mb-4">
                  {product.category || "Supplies"}
                </span>
                <h1 className="text-3xl font-extrabold text-gray-900 leading-tight mb-4">
                  {product.item_name}
                </h1>
                <p className="text-3xl font-black text-[#018D43] mb-6">
                  ${product.price.toFixed(2)}
                </p>

                <hr className="border-gray-100 my-6" />

                <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-3">
                  Description
                </h3>
                <p className="text-gray-600 text-base leading-relaxed mb-8">
                  {product.short_description}
                </p>

                {/* Features Checklist */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Check className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                    <span>Tested & approved for commercial environments</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Shield className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                    <span>Antibacterial & eco-friendly materials</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Truck className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                    <span>Rapid delivery across Greater Sydney</span>
                  </div>
                </div>
              </div>

              <div>
                <AddToCartButton
                  itemCode={product.item_code}
                  label="Add to Shopping Cart"
                  className="w-full bg-[#018D43] hover:bg-[#007436] text-white rounded-full py-4 text-center font-bold flex items-center justify-center gap-3 transition-all shadow-md text-base"
                />
                <p className="text-center text-xs text-gray-400 mt-3">
                  Secure transaction powered by Stripe. Delivery terms apply.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
