"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type SheetContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const SheetContext = React.createContext<SheetContextValue | null>(null);

function Sheet({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <SheetContext.Provider value={{ open, setOpen: onOpenChange }}>
      {children}
    </SheetContext.Provider>
  );
}

function SheetTrigger({
  children,
  asChild = false,
}: {
  children: React.ReactNode;
  asChild?: boolean;
}) {
  const context = React.useContext(SheetContext);
  if (!context) {
    throw new Error("SheetTrigger must be used within Sheet");
  }

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: () => context.setOpen(true),
    });
  }

  return <button onClick={() => context.setOpen(true)}>{children}</button>;
}

function SheetClose({ children }: { children: React.ReactNode }) {
  const context = React.useContext(SheetContext);
  if (!context) {
    throw new Error("SheetClose must be used within Sheet");
  }

  return (
    <button onClick={() => context.setOpen(false)} type="button">
      {children}
    </button>
  );
}

function SheetContent({
  side = "right",
  className,
  children,
}: {
  side?: "left" | "right";
  className?: string;
  children: React.ReactNode;
}) {
  const context = React.useContext(SheetContext);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (!context?.open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1000]">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => context.setOpen(false)}
      />
      <div
        className={cn(
          "absolute top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col",
          side === "right" ? "right-0" : "left-0",
          className
        )}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

function SheetHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("p-6 border-b", className)}>{children}</div>;
}

function SheetTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <h2 className={cn("text-2xl font-semibold", className)}>{children}</h2>;
}

function SheetDescription({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={cn("text-sm text-muted-foreground mt-1", className)}>{children}</p>;
}

function SheetFooter({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("p-6 border-t mt-auto", className)}>{children}</div>;
}

function SheetCloseButton() {
  const context = React.useContext(SheetContext);
  if (!context) return null;

  return (
    <button
      type="button"
      onClick={() => context.setOpen(false)}
      className="rounded-full p-2 hover:bg-gray-100 transition-colors"
      aria-label="Close sheet"
    >
      <X className="h-5 w-5" />
    </button>
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetCloseButton,
};
