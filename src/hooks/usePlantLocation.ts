"use client";
import { useEffect, useState } from "react";
import type { PlantLocation } from "../types.ts";

const STORAGE_KEY = "shui:location";

export function usePlantLocation() {
  const [location, setLocation] = useState<PlantLocation>("indoor");

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "outdoor") setLocation("outdoor");
    } catch {}
  }, []);

  const change = (next: PlantLocation) => {
    setLocation(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  };

  return [location, change] as const;
}
