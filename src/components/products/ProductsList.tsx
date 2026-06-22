"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { getAuroraProducts, AuroraProduct } from "@/lib/aurora-services";
import { Loader2, AlertTriangle } from "lucide-react";

export type { AuroraProduct as Product };

export default function ProductsList({ initialProducts }: { initialProducts?: AuroraProduct[] } = {}) {
  const [products, setProducts] = useState<AuroraProduct[]>(initialProducts || []);
  const [loading, setLoading] = useState(!initialProducts);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProducts) {
      setProducts(initialProducts);
      setLoading(false);
      return;
    }
    getAuroraProducts()
      .then((data) => {
        setProducts(data);
        if (data.length === 0) setError(null);
      })
      .catch((err: any) => {
        console.error("Failed to fetch products:", err);
        setError(err.message || "Something went wrong while fetching products.");
      })
      .finally(() => setLoading(false));
  }, [initialProducts]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-[#018D43]" />
        <p className="text-gray-500 text-sm">Loading product catalog...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-red-50 border border-red-200 rounded-3xl text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <div>
          <h3 className="text-lg font-bold text-red-800">Failed to Load Products</h3>
          <p className="text-sm text-red-600 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-500">No products available at the moment.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Premium <span className="text-[#018D43]">Products</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
            Aurora Clean provides industry-grade antibacterial wipes and high-quality dispensers designed for gyms, offices, medical spaces, and corporate environments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, idx) => (
            <motion.div
              key={product.item_code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all flex flex-col h-full"
            >
              <div className="relative h-64 w-full bg-gray-50">
                <Image
                  src={product.image || "/logo.png"}
                  alt={product.item_name}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-105"
                  sizes="(max-w-768px) 100vw, 33vw"
                />
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <span className="inline-block text-[10px] font-bold text-[#018D43] bg-emerald-50 px-2 py-0.5 rounded-md mb-2 w-max uppercase tracking-wider">
                  {product.category || "Supplies"}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 leading-tight min-h-[44px]">
                  {product.item_name}
                </h3>
                <p className="text-2xl font-black text-[#018D43] mb-3">
                  ${product.price.toFixed(2)}
                </p>
                <p className="text-gray-600 text-sm mb-6 flex-grow line-clamp-3">
                  {product.features || product.short_description}
                </p>
                <div className="mt-auto">
                  <AddToCartButton
                    itemCode={product.item_code}
                    label="Add to Cart"
                    className="w-full bg-[#018D43] text-white hover:bg-[#007436] rounded-full py-3 font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
