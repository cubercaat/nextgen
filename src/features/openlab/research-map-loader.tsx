"use client";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui";
export const ResearchMapLoader = dynamic(() => import("./research-map"), { ssr: false, loading: () => <Skeleton className="h-[520px] rounded-3xl" /> });
