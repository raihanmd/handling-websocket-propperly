import { Metadata } from "next";
import { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "Feed Layout",
  description: "Layout for the feed section",
};

export default function layout({ children }: PropsWithChildren) {
  return children;
}
