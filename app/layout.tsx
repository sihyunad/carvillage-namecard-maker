import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "명함 제작소 | 상담원 명함 이미지 만들기",
  description:
    "상담원이 직접 정보를 입력하고 제휴사 명함 이미지를 고화질 PNG로 저장하는 도구입니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
