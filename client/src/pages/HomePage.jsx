function HomePage() {
  return (
    <main className="min-h-screen bg-[#f5f7fb] px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 font-semibold tracking-wider text-blue-600">
          SKYBOOK
        </p>

        <h1 className="mb-4 text-4xl font-bold text-[#101d35] md:text-5xl">
          Your journey starts here.
        </h1>

        <p className="max-w-2xl text-lg text-slate-600">
          Search flights, compare options, and manage your bookings in one
          place.
        </p>

        <p className="mt-8 text-sm text-slate-500">
          Flight search will be connected to the backend in the next step.
        </p>
      </div>
    </main>
  )
}

export default HomePage