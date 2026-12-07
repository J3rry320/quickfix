import type { Metadata } from "next";
import NotFoundView from "@/components/ui/NotFoundView";

export const metadata: Metadata = {
  title: "404 - Page Not Found | Quick Fix",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFoundPage() {
  return <NotFoundView />;
}
