import { CalendarDays, Heart, Compass } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";
import Card from "../components/Card";

const stats = [
  {
    title: "Upcoming Events",
    value: 0,
    icon: CalendarDays,
  },
  {
    title: "Saved Events",
    value: 0,
    icon: Heart,
  },
  {
    title: "My Itineraries",
    value: 0,
    icon: Compass,
  },
];

function DashboardPreview() {
  return (
    <DashboardLayout activePage="/dashboard">
      <div className="mb-8">
        <p className="text-sm font-semibold text-primary">YOUR WORKSPACE</p>

        <h1 className="text-3xl font-bold text-charcoal mt-2">Dashboard</h1>

        <p className="text-muted mt-2">Your events at a glance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center mb-4">
                <Icon size={23} className="text-primary" aria-hidden="true" />
              </div>

              <p className="text-muted">{item.title}</p>

              <h2 className="text-3xl font-bold text-charcoal mt-2">
                {item.value}
              </h2>
            </Card>
          );
        })}
      </div>

      <div className="mt-6">
        <Card title="Upcoming Activity">
          <div className="text-center py-12">
            <CalendarDays
              size={42}
              className="text-primary mx-auto mb-4"
              aria-hidden="true"
            />

            <h3 className="font-semibold text-charcoal">No upcoming events</h3>

            <p className="text-muted text-sm mt-2">
              Your upcoming events will appear here.
            </p>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default DashboardPreview;
