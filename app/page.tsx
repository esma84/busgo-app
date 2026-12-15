export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <main className="w-full max-w-xl rounded-2xl border border-[#2a2a2a] bg-[#141414] p-10 shadow-[inset_4px_0_0_0_#e10600]">
        <p className="text-sm font-medium tracking-wide text-[#ff3b30]">
          BusGo
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#f4f4f5]">
          The scaffold is ready.
        </h1>
        <p className="mt-4 text-lg leading-8 text-[#a1a1aa]">
          Next.js App Router, TypeScript, and Tailwind, with Prisma initialized
          for PostgreSQL.
        </p>
        <a
          className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500]"
          href="https://nextjs.org/docs"
        >
          Next.js docs
        </a>
      </main>
    </div>
  );
}
