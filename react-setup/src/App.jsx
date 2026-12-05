import { useState } from "react";
import { Search, Mail, Lock } from "lucide-react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Button from "./components/Button";
import Card from "./components/Card";
import EventCard from "./components/EventCard";
import Input from "./components/Input";

const events = [
  {
    id: 1,
    title: "Summer Music Festival",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Festival stage lit up in the evening",
    date: "Jun 10, 2027",
    location: "Tempelhof, Berlin",
    price: "$45",
    badge: "Selling fast",
  },
  {
    id: 2,
    title: "Food & Wine Expo",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Plated dishes on a restaurant table",
    date: "Jun 10, 2027",
    location: "Kühlhaus, Berlin",
    price: "Free",
    badge: "Free",
  },
  {
    id: 3,
    title: "Future Tech Conference",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Conference audience watching a speaker",
    date: "Jun 12, 2027",
    location: "CityCube, Berlin",
    price: "$120",
    badge: "Upcoming",
  },
];

function App() {
  const [savedEvents, setSavedEvents] = useState([]);
  const [search, setSearch] = useState("");

  function toggleSave(id) {
    setSavedEvents((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  const filteredEvents = events.filter((event) =>
    `${event.title} ${event.location}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-5 py-12">
        <section className="text-center mb-12">
          <h1 className="text-4xl font-bold text-charcoal">
            Welcome to gather.
          </h1>

          <p className="mt-4 text-muted">
            Discover experiences. Make memories.
          </p>
        </section>

        {/* Button components */}

        <section className="mb-12">
          <Card title="Button Components">
            <div className="flex flex-wrap gap-4">
              <Button>Explore Events</Button>

              <Button variant="outline">Log in</Button>

              <Button variant="soft">View Details</Button>

              <Button variant="danger">Delete Event</Button>

              <Button disabled>Submit</Button>
            </div>
          </Card>
        </section>

        {/* Search input */}

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-charcoal mb-5">
            Featured Events
          </h2>

          <div className="max-w-xl">
            <Input
              label="Find an event"
              icon={Search}
              type="search"
              placeholder="Search events, cities or venues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        {/* Event cards */}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              {...event}
              saved={savedEvents.includes(event.id)}
              onSave={() => toggleSave(event.id)}
            />
          ))}

          {filteredEvents.length === 0 && (
            <p className="text-muted col-span-full text-center py-10">
              No events found.
            </p>
          )}
        </section>

        {/* General cards */}

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          <Card title="Available Events">
            <p className="text-4xl font-bold text-primary">{events.length}</p>
          </Card>

          <Card title="Saved Events">
            <p className="text-4xl font-bold text-primary">
              {savedEvents.length}
            </p>
          </Card>
        </section>

        {/* Input components */}

        <section className="mb-12">
          <Card title="Input Components">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Email address"
                icon={Mail}
                type="email"
                placeholder="Enter your email"
                required
              />

              <Input
                label="Password"
                icon={Lock}
                type="password"
                placeholder="Enter your password"
                required
              />

              <Input
                label="Error example"
                type="email"
                defaultValue="example"
                error="Please enter a valid email address."
              />

              <Input
                label="Disabled input"
                placeholder="Unavailable"
                disabled
              />
            </div>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default App;
