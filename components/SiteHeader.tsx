export function SiteHeader() {
  return (
    <header className="border-b border-[#2a2a2a] bg-[#0a0a0a]">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <a href="/" className="text-lg font-semibold tracking-tight text-[#f4f4f5]">
          Bus<span className="text-[#e10600]">Go</span>
        </a>
        <nav className="flex items-center gap-5 text-sm">
          <a href="/search" className="text-[#f4f4f5]">
            Sefer ara
          </a>
          <a href="/reservations" className="text-[#ff3b30]">
            Rezervasyonlar
          </a>
          <a
            href="/login"
            className="rounded-full bg-[#e10600] px-4 py-2 font-medium text-white hover:bg-[#b50500]"
          >
            Giriş
          </a>
        </nav>
      </div>
    </header>
  );
}
