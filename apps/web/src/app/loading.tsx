export default function Loading() {
  return (
    <main className="min-h-screen bg-[#f6f7f4] px-5 py-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-8 w-48 rounded bg-[#d9ded6]" />
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div className="h-32 rounded-lg border border-[#d9ded6] bg-white" key={item} />
          ))}
        </div>
        <div className="mt-6 h-96 rounded-lg border border-[#d9ded6] bg-white" />
      </div>
    </main>
  );
}
