import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Watch History",
  description: "Manage your personal Dramaflix watch history and continue watching list.",
  alternates: {
    canonical: "/watch-history",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function WatchHistoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
