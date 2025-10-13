export default function HomePage() {
  return (
    <section className="text-center">
      <h2 className="text-3xl font-bold mb-4">Welcome to Team Collaboration</h2>
      <p className="text-lg text-gray-600 mb-6">
        A platform to collaborate on projects and manage tasks effectively.
      </p>
      <div className="flex justify-center gap-4">
        <a
          href="/signup"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700"
        >
          Get Started
        </a>
        <a
          href="/login"
          className="bg-gray-200 px-4 py-2 rounded-lg shadow hover:bg-gray-300"
        >
          Login
        </a>
      </div>
    </section>
  );
}
