import type React from "react"
import type { Metadata } from "next"
import { Suspense } from "react"
import "./globals.css"
import { Geist, Geist_Mono, Source_Serif_4 } from 'next/font/google'

// Initialize fonts
const geist_font = Geist({ weight: ["100", "300", "400", "500", "700", "900"], preload: false })
const geist_mono = Geist_Mono({ weight: ["100", "200", "300", "400", "500", "600", "700"], preload: false })
const font_geist_serif = Source_Serif_4({ weight: ["200", "300", "400", "500", "600", "700", "800", "900"], preload: false })

export const metadata: Metadata = {
    title: "MealMarket - Grocery Shopping Groups",
    description: "Collaborate on grocery shopping with family and friends",
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <body className={`font-sans`}>
                <Suspense fallback={null}>{children}</Suspense>
            </body>
        </html>
    )
}
