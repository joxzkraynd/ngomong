"use client"

import * as React from "react"
import Link from "next/link"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { ProjectCard, type Project } from "@/components/project-card"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
// No icons used in this page anymore

const projects: Project[] = [
  // ... (keeping the same projects data)
  {
    id: "proj-1",
    name: "Voiceover Video TikTok",
    updatedAt: "2 hours ago",
    language: "Indonesian",
    voice: "Achernar",
    characterCount: 1250,
    content: "Hei, kamu lagi nyari skincare yang cocok buat kulit sensitif? Tenang, aku punya rekomendasinya! Produk ini udah aku pakai selama tiga bulan dan hasilnya luar biasa. Kulitku jadi lebih cerah, lembap, dan nggak gampang iritasi lagi. Yang paling aku suka, bahannya alami dan dermatologis tested. Yuk cobain sekarang, link-nya ada di bio!"
  },
  {
    id: "proj-2",
    name: "Podcast Intro",
    updatedAt: "1 day ago",
    language: "English (US)",
    voice: "Journey (Male)",
    characterCount: 450,
    content: "Welcome back to another episode of Mind & Momentum — the podcast where we explore the intersection of technology, creativity, and the human experience. I'm your host, and today we have an incredible guest joining us. She's a researcher, entrepreneur, and author of three bestselling books on behavioral psychology."
  },
  {
    id: "proj-3",
    name: "Narration Chapter 1",
    updatedAt: "3 days ago",
    language: "Indonesian",
    voice: "Female (Studio)",
    characterCount: 8900,
    content: "Bab Pertama: Awal Mula\n\nHujan turun deras malam itu ketika Raka pertama kali menginjakkan kaki di kota yang pernah mencuri segalanya darinya. Delapan tahun berlalu, namun aroma tanah basah dan asap knalpot di persimpangan jalan itu masih sama persis seperti yang ia ingat. Ia menarik kerah jaketnya lebih tinggi, bukan karena dingin, melainkan karena ia belum siap dikenali siapapun."
  },
  {
    id: "proj-4",
    name: "Iklan Produk Skincare",
    updatedAt: "5 days ago",
    language: "Indonesian",
    voice: "Wavenet D",
    characterCount: 620,
    content: "Perkenalkan Lumière Serum — inovasi terbaru dalam perawatan kulit yang menggabungkan teknologi nano-encapsulation dengan bahan-bahan alami pilihan dari enam penjuru dunia. Formula eksklusif kami bekerja dari dalam, memperbaiki lapisan epidermis dan meningkatkan produksi kolagen secara alami. Rasakan perbedaannya dalam 14 hari."
  },
  {
    id: "proj-5",
    name: "Audiobook Chapter 3",
    updatedAt: "1 week ago",
    language: "English (UK)",
    voice: "Neural2 F",
    characterCount: 15400,
    content: "Chapter Three: The Weight of Small Things\n\nEleanor had always believed that the significant moments in a life announced themselves with fanfare — a slamming door, a ringing telephone, a letter slipped under a door. What nobody told her was that the most important things tend to arrive quietly, folded into the ordinary fabric of a Tuesday afternoon."
  },
  {
    id: "proj-6",
    name: "YouTube Tutorial Intro",
    updatedAt: "1 week ago",
    language: "Indonesian",
    voice: "Achernar",
    characterCount: 380,
    content: "Halo semuanya dan selamat datang kembali di channel-ku! Di video kali ini, aku bakal ngajarin kalian cara membuat animasi 3D dari nol menggunakan Blender — gratis, powerful, dan bisa dipakai siapapun. Pastikan kalian sudah download Blender versi terbaru ya. Kalau sudah siap, langsung aja kita mulai!"
  },
  {
    id: "proj-7",
    name: "Promo Event Akhir Tahun",
    updatedAt: "2 weeks ago",
    language: "Indonesian",
    voice: "Female (Studio)",
    characterCount: 970,
    content: "Jangan lewatkan Festival Akhir Tahun terbesar se-Asia Tenggara! Selama tiga hari penuh, nikmati lebih dari dua ratus brand lokal dan internasional dengan diskon hingga delapan puluh persen. Ada pameran seni, pertunjukan musik live, dan workshop kreatif yang bisa kamu ikuti secara gratis. Catat tanggalnya — 28, 29, dan 30 Desember!"
  },
  {
    id: "proj-8",
    name: "E-Learning Module 2",
    updatedAt: "2 weeks ago",
    language: "English (US)",
    voice: "Journey (Female)",
    characterCount: 5200,
    content: "Module Two: Foundations of Machine Learning\n\nIn this module, we'll explore the core concepts that underpin modern machine learning systems. By the end of this section, you'll understand the difference between supervised and unsupervised learning, be able to identify appropriate algorithms for different problem types, and have a solid grasp of how models are trained and evaluated."
  },
  {
    id: "proj-9",
    name: "Narasi Dokumenter",
    updatedAt: "3 weeks ago",
    language: "Indonesian",
    voice: "Wavenet B",
    characterCount: 11800,
    content: "Di ujung timur kepulauan Indonesia, tersembunyi di balik rimbunnya hutan hujan tropis, hidup sebuah komunitas yang telah menjaga keseimbangan alam selama berabad-abad. Mereka tidak memiliki kata untuk 'sampah' dalam bahasa mereka — karena bagi mereka, setiap sesuatu yang ada di bumi akan kembali kepada bumi. Ini adalah kisah mereka."
  },
]

export default function Page() {
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.content?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between border-b px-4">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-vertical:h-4 data-vertical:self-auto"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink asChild>
                  <Link href="/app">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Studio</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block w-32 lg:w-48">
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button>
            New Project
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 overflow-y-auto">
        {/* Search bar for mobile only */}
        <div className="sm:hidden w-full">
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
            />
          ))}

          {filteredProjects.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <h3 className="text-lg font-medium">No projects found</h3>
              <p className="text-muted-foreground">Try adjusting your search query.</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

