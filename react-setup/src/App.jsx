import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Button from "./components/Button";

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-24">
        <h1 className="text-4xl font-bold text-charcoal text-center">
          Welcome to gather.
        </h1>

        <p className="mt-4 text-muted text-center">
          Discover experiences. Make memories.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <Button variant="primary">Explore Events</Button>

          <Button variant="outline">Log in</Button>

          <Button variant="soft">View Details</Button>

          <Button variant="danger">Delete Event</Button>

          <Button disabled>Submit</Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
