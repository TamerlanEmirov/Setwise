import AuthTest from "../components/AuthTest";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-xl space-y-6">
        <h1 className="text-3xl font-bold">Setwise</h1>
        <p className="text-zinc-500">
          Backend authentication integration test
        </p>

        <AuthTest />
      </div>
    </main>
  );
}