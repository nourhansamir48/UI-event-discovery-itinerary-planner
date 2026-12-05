import Sidebar from "./components/Sidebar";

function App() {
  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar activePage="/dashboard" />

      <main className="flex-1 min-w-0 p-8 pb-28 sm:pb-8">
        <h1 className="text-3xl font-bold text-charcoal">Dashboard</h1>

        <p className="mt-2 text-muted">Your events at a glance.</p>
      </main>
    </div>
  );
}

export default App;
