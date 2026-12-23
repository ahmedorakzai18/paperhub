import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Purana Parcha",
  description:
    "University past papers, department by department. Currently previewing IMSciences Peshawar Software Engineering Semester III sample listings.",
};

const themeInitScript = `
(function () {
  try {
    var newKey = "purana-parcha-theme";
    var oldKey = "paperhub-theme";
    var saved = localStorage.getItem(newKey);
    if (saved === null) {
      var legacy = localStorage.getItem(oldKey);
      if (legacy === "light" || legacy === "dark") {
        saved = legacy;
        localStorage.setItem(newKey, legacy);
        localStorage.removeItem(oldKey);
      }
    }
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = saved === "dark" || (saved !== "light" && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-background text-foreground font-sans">
        {children}
      </body>
    </html>
  );
}
