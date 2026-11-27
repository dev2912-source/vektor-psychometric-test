import './globals.css'
import { Plus_Jakarta_Sans, Lora } from 'next/font/google'
import { Toaster } from 'sonner'
import Header from '../components/Header'
import Footer from '../components/Footer'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-sans',
})

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-serif',
})

export const metadata = {
  title: 'Vektor AI | Psychometric Career Architecture',
  description:
    'Map 60 psychometric dimensions into a clinical, evidence-backed 5-year career roadmap built for ambitious students.',
  openGraph: {
    title: 'Vektor AI | Psychometric Career Architecture',
    description:
      '60-dimension psychometric diagnostic, interactive radar profile, 5-year roadmap, and A4 PDF export.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vektor AI | Psychometric Career Architecture',
    description:
      'Map 60 psychometric dimensions into an evidence-backed 5-year career roadmap.',
  },
}

const App = ({ children }) => {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${lora.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);',
          }}
        />
      </head>
      <body className="min-h-screen bg-[#FAF8F4] text-[#1C1917] font-sans antialiased">
        <div className="page-shell flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}

export default App
