export default function Home() {
  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center">
      <main className="text-center text-white px-6">
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          Learn. Build. Get Mentored — 1-1
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-200 max-w-3xl mx-auto">
          Personal guidance for AI, ML, and Computer Science learners. Connect
          with expert mentors from top universities.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="bg-white text-primary-navy px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-colors">
            Submit a Learning Request
          </button>
          <button className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-primary-navy transition-colors">
            Talk to Our Team
          </button>
        </div>
        <div className="mt-12 text-sm text-gray-300">
          🚀 Project setup complete! Ready to build the learning platform.
        </div>
      </main>
    </div>
  );
}
