import { SiteHeader } from "@/components/SiteHeader";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-20">
        <p className="text-sm font-medium tracking-[0.2em] text-[#ff3b30]">BUSGO</p>
        <h1 className="mt-4 max-w-xl text-5xl font-semibold tracking-tight text-[#f4f4f5]">
          Şehirler arası otobüs bileti.
        </h1>
        <p className="mt-4 max-w-lg text-lg leading-8 text-[#a1a1aa]">
          Seferi seçin, koltuğunuzu ayırın, ödemeye geçin.
        </p>
        <a
          href="/search"
          className="mt-8 inline-flex h-12 w-fit items-center justify-center rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500]"
        >
          Sefer ara
        </a>
      </main>
    </div>
  );
}
