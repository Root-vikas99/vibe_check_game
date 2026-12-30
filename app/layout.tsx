import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata = { title: "Vibe Check" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={cn("font-sans", geist.variable)}><body><main className="mx-auto max-w-md space-y-4 p-4">{children}</main></body></html>);
}
