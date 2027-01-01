"use client";
import { useEffect } from "react";
import { removeFromCart } from "@/features/cart/store";

/** Takes what has just been paid for out of this device's cart. */
export function ClearBought({ variantIds }: { variantIds: string[] }) {
  const key = variantIds.join(",");
  useEffect(() => removeFromCart(...key.split(",")), [key]);
  return null;
}
