import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "在线转竹知了｜按住屏幕，听见夏天",
  description:
    "在线转竹知了：按住屏幕或摇晃手机，让竹知了嗡嗡转起来。仿真、传统、纸艺三种风格一键切换。",
  applicationName: "在线竹知了",
  alternates: { canonical: "https://zhuzhiliao.szlk.uk" },
  openGraph: {
    title: "在线转竹知了",
    description: "按住屏幕，听见夏天。",
    url: "https://zhuzhiliao.szlk.uk",
    siteName: "在线竹知了",
    locale: "zh_CN",
    type: "website",
    images: [
      {
        url: "https://zhuzhiliao.szlk.uk/og.png",
        width: 1200,
        height: 630,
        alt: "一只正在旋转的竹知了，文字为在线转竹知了，按住屏幕听见夏天",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "在线转竹知了",
    description: "按住屏幕，听见夏天。",
    images: ["https://zhuzhiliao.szlk.uk/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f2d58c",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
