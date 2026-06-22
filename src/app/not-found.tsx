"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Home, ArrowLeft, MessageCircle } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex flex-col items-center justify-center px-4 py-24">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-100 rounded-full blur-3xl opacity-40 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-100 rounded-full blur-3xl opacity-40 translate-x-1/3 translate-y-1/3 pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full text-center flex flex-col items-center gap-8">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link href="/">
            <Image
              src="/logo.png"
              alt="Aurora Clean Services"
              width={160}
              height={44}
              priority
            />
          </Link>
        </motion.div>

        {/* 404 number */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative"
        >
          <span className="text-[160px] font-black leading-none text-emerald-600/10 select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-7xl sm:text-8xl font-black text-[#018D43]">
              404
            </span>
          </div>
        </motion.div>

        {/* Heading & description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-3"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Page Not Found
          </h1>
          <p className="text-gray-500 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
            Looks like this page has been tidied away. It may have moved, been
            removed, or never existed.
          </p>
        </motion.div>

        {/* Divider with leaf icon */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="flex items-center gap-3 text-emerald-400"
        >
          <span className="h-px w-16 bg-emerald-200" />
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 fill-emerald-400"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 008 20C19 20 22 3 22 3c-1 2-8 2-8 2z" />
          </svg>
          <span className="h-px w-16 bg-emerald-200" />
        </motion.div>

        {/* Quick links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#018D43] text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-[#007436] transition-all shadow-md hover:shadow-lg"
          >
            <Home size={16} />
            Go Home
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-full font-bold text-sm hover:border-[#018D43] hover:text-[#018D43] transition-all shadow-sm"
          >
            Our Services
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-full font-bold text-sm hover:border-[#018D43] hover:text-[#018D43] transition-all shadow-sm"
          >
            <MessageCircle size={16} />
            Contact Us
          </Link>
        </motion.div>

        {/* Back link */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.45 }}
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#018D43] transition-colors font-medium cursor-pointer"
        >
          <ArrowLeft size={14} />
          Go back to previous page
        </motion.button>
      </div>
    </main>
  );
}
