import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { Ambient } from "@/components/Ambient";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DEFAULT_THEME, themeInitScript } from "@/lib/theme";
import "./globals.css";

const serif = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
});

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Café Commerce — microlotes torrados sob demanda",
    template: "%s · Café Commerce",
  },
  description:
    "Microlotes brasileiros torrados sob demanda. Catálogo servido por uma API Laravel, vitrine em Next.js.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      // O script inline corrige data-theme antes da hidratação; o React aceita o DOM.
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${serif.variable} ${sans.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <Ambient />
          <Header />
          {/* Sem largura máxima aqui: as seções da landing sangram até a borda
              e cada página aplica o seu próprio container. */}
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
