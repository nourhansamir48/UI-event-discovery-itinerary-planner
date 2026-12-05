/**
 * Static presentation data for the Gather pages.
 *
 * This file intentionally contains no fetching, persistence or global state.
 * Push 4 can replace these values with data from the app's state layer later.
 */

export const events = [
  {
    id: "summer-music-festival",
    title: "Summer Music Festival",
    category: "Music",
    categorySlug: "music",
    date: "June 10, 2027",
    dateTime: "2027-06-10",
    weekday: "Thursday",
    day: "10",
    month: "JUN",
    time: "4:00 PM",
    timeRange: "4:00–7:00 PM",
    venue: "Tempelhof Field",
    city: "Berlin",
    address: "Tempelhofer Damm, 12101 Berlin",
    price: 45,
    priceLabel: "$45",
    badge: "Selling fast",
    badgeTone: "default",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Festival stage lit up in the evening",
    summary:
      "An afternoon of live music, good food, and the best summer energy in Berlin.",
    about:
      "Gather with friends for an afternoon of performances by emerging artists and headline acts. Discover your next favorite sound, enjoy food from local vendors, and make a moment of it.",
    highlights: [
      "Live performances on the main stage.",
      "Food stalls and places to relax between sets.",
      "An outdoor setting with space to meet friends.",
    ],
    schedule: [
      {
        time: "4:00 PM",
        dateTime: "2027-06-10T16:00:00+02:00",
        label: "Doors open and opening artists",
      },
      {
        time: "5:00 PM",
        dateTime: "2027-06-10T17:00:00+02:00",
        label: "Main-stage performances",
      },
      {
        time: "6:00 PM",
        dateTime: "2027-06-10T18:00:00+02:00",
        label: "Headline set",
      },
      {
        time: "7:00 PM",
        dateTime: "2027-06-10T19:00:00+02:00",
        label: "Event ends",
      },
    ],
    interested: "2,480 people interested",
  },
  {
    id: "food-and-wine-expo",
    title: "Food & Wine Expo",
    category: "Food",
    categorySlug: "food",
    date: "June 10, 2027",
    dateTime: "2027-06-10",
    weekday: "Thursday",
    day: "10",
    month: "JUN",
    time: "7:30 PM",
    timeRange: "7:30–9:00 PM",
    venue: "Kühlhaus",
    city: "Berlin",
    address: "Luckenwalder Str. 3, 10963 Berlin",
    price: 0,
    priceLabel: "Free",
    badge: "Free",
    badgeTone: "green",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Plated dishes and wine glasses on a restaurant table",
    summary:
      "A relaxed evening of tastings, small plates, and wines from local makers.",
    about:
      "Meet the people behind Berlin's independent food scene. The expo brings together small kitchens, winemakers and pastry chefs for an easygoing evening of samples and conversation.",
    highlights: [
      "Tastings from independent Berlin kitchens.",
      "A guided flight of regional wines.",
      "Open seating for meeting new people.",
    ],
    schedule: [
      {
        time: "7:30 PM",
        dateTime: "2027-06-10T19:30:00+02:00",
        label: "Doors open and first tastings",
      },
      {
        time: "8:00 PM",
        dateTime: "2027-06-10T20:00:00+02:00",
        label: "Winemaker spotlight",
      },
      {
        time: "8:45 PM",
        dateTime: "2027-06-10T20:45:00+02:00",
        label: "Dessert and final pours",
      },
      {
        time: "9:00 PM",
        dateTime: "2027-06-10T21:00:00+02:00",
        label: "Event ends",
      },
    ],
    interested: "1,120 people interested",
  },
  {
    id: "future-tech-conference",
    title: "Future Tech Conference",
    category: "Tech",
    categorySlug: "tech",
    date: "June 12, 2027",
    dateTime: "2027-06-12",
    weekday: "Saturday",
    day: "12",
    month: "JUN",
    time: "8:00 PM",
    timeRange: "8:00–10:00 PM",
    venue: "CityCube",
    city: "Berlin",
    address: "Messedamm 26, 14055 Berlin",
    price: 120,
    priceLabel: "$120",
    badge: "Upcoming",
    badgeTone: "default",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Conference audience watching a speaker on stage",
    summary:
      "A late-day look at the ideas shaping the next decade of technology.",
    about:
      "Spend an evening with founders, researchers and designers working on the next wave of products. Short talks are followed by a relaxed networking session in the CityCube lounge.",
    highlights: [
      "Talks from founders and product teams.",
      "A live demo area for early prototypes.",
      "Networking drinks after the final session.",
    ],
    schedule: [
      {
        time: "8:00 PM",
        dateTime: "2027-06-12T20:00:00+02:00",
        label: "Welcome and opening talk",
      },
      {
        time: "8:30 PM",
        dateTime: "2027-06-12T20:30:00+02:00",
        label: "Product demonstrations",
      },
      {
        time: "9:15 PM",
        dateTime: "2027-06-12T21:15:00+02:00",
        label: "Founder panel",
      },
      {
        time: "10:00 PM",
        dateTime: "2027-06-12T22:00:00+02:00",
        label: "Networking and close",
      },
    ],
    interested: "3,050 people interested",
  },
  {
    id: "architecture-after-hours",
    title: "Architecture After Hours",
    category: "Arts",
    categorySlug: "arts",
    date: "June 12, 2027",
    dateTime: "2027-06-12",
    weekday: "Saturday",
    day: "12",
    month: "JUN",
    time: "5:00 PM",
    timeRange: "5:00–7:00 PM",
    venue: "Museum Island",
    city: "Berlin",
    address: "Bodestraße, 10178 Berlin",
    price: 30,
    priceLabel: "$30",
    badge: "Popular",
    badgeTone: "default",
    image:
      "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Modern architecture with clean geometric lines",
    summary:
      "An evening walk through Berlin's most talked-about architecture.",
    about:
      "Join a small guided walk across Museum Island and discover the stories behind the buildings that define the city's skyline. The route ends with a short talk and a warm drink.",
    highlights: [
      "A guided walk led by local architects.",
      "Stories behind five landmark buildings.",
      "A short closing talk with warm drinks.",
    ],
    schedule: [
      {
        time: "5:00 PM",
        dateTime: "2027-06-12T17:00:00+02:00",
        label: "Meet at Museum Island",
      },
      {
        time: "5:20 PM",
        dateTime: "2027-06-12T17:20:00+02:00",
        label: "Guided architecture walk",
      },
      {
        time: "6:30 PM",
        dateTime: "2027-06-12T18:30:00+02:00",
        label: "Closing talk and drinks",
      },
      {
        time: "7:00 PM",
        dateTime: "2027-06-12T19:00:00+02:00",
        label: "Event ends",
      },
    ],
    interested: "860 people interested",
  },
  {
    id: "berlin-jazz-nights",
    title: "Berlin Jazz Nights",
    category: "Music",
    categorySlug: "music",
    date: "June 11, 2027",
    dateTime: "2027-06-11",
    weekday: "Friday",
    day: "11",
    month: "JUN",
    time: "8:30 PM",
    timeRange: "8:30–11:00 PM",
    venue: "A-Trane",
    city: "Berlin",
    address: "Bleibtreustraße 1, 10623 Berlin",
    price: 25,
    priceLabel: "$25",
    badge: "Intimate",
    badgeTone: "default",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Saxophone player performing in a small jazz club",
    summary:
      "A close-up night of live jazz in one of Berlin's best small rooms.",
    about:
      "Settle in for two sets from a rotating group of Berlin-based players. The room is small, the sound is warm, and the bar stays open through the final encore.",
    highlights: [
      "Two live sets in an intimate club.",
      "A rotating lineup of local jazz players.",
      "Bar service throughout the evening.",
    ],
    schedule: [
      {
        time: "8:30 PM",
        dateTime: "2027-06-11T20:30:00+02:00",
        label: "Doors open",
      },
      {
        time: "9:00 PM",
        dateTime: "2027-06-11T21:00:00+02:00",
        label: "First set",
      },
      {
        time: "10:00 PM",
        dateTime: "2027-06-11T22:00:00+02:00",
        label: "Second set",
      },
      {
        time: "11:00 PM",
        dateTime: "2027-06-11T23:00:00+02:00",
        label: "Late close",
      },
    ],
    interested: "640 people interested",
  },
  {
    id: "street-food-market",
    title: "Street Food Market",
    category: "Food",
    categorySlug: "food",
    date: "June 11, 2027",
    dateTime: "2027-06-11",
    weekday: "Friday",
    day: "11",
    month: "JUN",
    time: "12:00 PM",
    timeRange: "12:00–6:00 PM",
    venue: "Markthalle Neun",
    city: "Berlin",
    address: "Eisenbahnstraße 42/43, 10997 Berlin",
    price: 0,
    priceLabel: "Free",
    badge: "Free",
    badgeTone: "green",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Street food stalls with fresh dishes",
    summary:
      "A long lunch of street food, market stalls and neighbourhood favourites.",
    about:
      "Spend the afternoon grazing through Markthalle Neun. Local vendors serve everything from hand-pulled noodles to fresh pastries, with plenty of tables for taking a break.",
    highlights: [
      "More than twenty independent food stalls.",
      "Vegetarian and vegan options throughout.",
      "Indoor seating and a relaxed market atmosphere.",
    ],
    schedule: [
      {
        time: "12:00 PM",
        dateTime: "2027-06-11T12:00:00+02:00",
        label: "Market opens",
      },
      {
        time: "2:00 PM",
        dateTime: "2027-06-11T14:00:00+02:00",
        label: "Chef demos on the main floor",
      },
      {
        time: "4:00 PM",
        dateTime: "2027-06-11T16:00:00+02:00",
        label: "Afternoon tastings",
      },
      {
        time: "6:00 PM",
        dateTime: "2027-06-11T18:00:00+02:00",
        label: "Market closes",
      },
    ],
    interested: "2,100 people interested",
  },
];

export const featuredEvents = [events[0], events[1], events[2]];
export const upcomingEvents = [events[0], events[1], events[3], events[2]];
export const eventsById = Object.fromEntries(
  events.map((event) => [event.id, event])
);

export const categories = [
  { name: "Music", slug: "music", count: "2,840", icon: "music" },
  { name: "Sports", slug: "sports", count: "1,420", icon: "sports" },
  { name: "Arts", slug: "arts", count: "980", icon: "arts" },
  { name: "Food", slug: "food", count: "760", icon: "food" },
  { name: "Travel", slug: "travel", count: "620", icon: "travel" },
];

export const dashboardStats = [
  {
    label: "Upcoming events",
    value: "4",
    note: "+2 this month",
    icon: "calendar",
  },
  {
    label: "Saved events",
    value: "12",
    note: "+3 this month",
    icon: "heart",
  },
  {
    label: "Total spending",
    value: "$195",
    note: "+8% this month",
    icon: "ticket",
  },
];

export const monthlyAttendance = [
  { month: "Jul", events: 1 },
  { month: "Aug", events: 2 },
  { month: "Sep", events: 5 },
  { month: "Oct", events: 4 },
  { month: "Nov", events: 7 },
  { month: "Dec", events: 3 },
  { month: "Jan", events: 5 },
  { month: "Feb", events: 9 },
  { month: "Mar", events: 4 },
  { month: "Apr", events: 7 },
  { month: "May", events: 6 },
  { month: "Jun", events: 8 },
];

export const savedByType = [
  { label: "Music", value: 40, color: "#6d5ae6" },
  { label: "Sports", value: 22, color: "#8d7df0" },
  { label: "Arts", value: 18, color: "#45a9a0" },
  { label: "Food", value: 12, color: "#f0b866" },
  { label: "Travel", value: 8, color: "#d9d6e8" },
];

export const itinerarySummary = {
  name: "Berlin summer weekend",
  dateRange: "June 10–12, 2027",
  days: 3,
  events: 4,
  estimated: "$195",
};

export const itineraryDays = [
  {
    id: "day-1",
    label: "THURSDAY, JUNE 10",
    title: "Opening night",
    events: [
      {
        eventId: "summer-music-festival",
        time: "4:00 PM",
        detail: "Tempelhof Field · 4:00–7:00 PM",
      },
      {
        eventId: "food-and-wine-expo",
        time: "7:30 PM",
        detail: "Kühlhaus · 7:30–9:00 PM",
      },
    ],
  },
  {
    id: "day-2",
    label: "FRIDAY, JUNE 11",
    title: "City discoveries",
    events: [],
  },
  {
    id: "day-3",
    label: "SATURDAY, JUNE 12",
    title: "Ideas and architecture",
    events: [
      {
        eventId: "architecture-after-hours",
        time: "5:00 PM",
        detail: "Museum Island · 5:00–7:00 PM",
      },
      {
        eventId: "future-tech-conference",
        time: "8:00 PM",
        detail: "CityCube · 8:00–10:00 PM",
      },
    ],
  },
];

export const profile = {
  name: "Sarah Johnson",
  initials: "SJ",
  firstName: "Sarah",
  lastName: "Johnson",
  email: "sarah.johnson@example.com",
  phone: "+49 151 234 5678",
  homeCity: "Berlin, Germany",
  memberSince: "January 2024",
  preferences: [
    { label: "Music", icon: "music", selected: true },
    { label: "Arts & culture", icon: "arts", selected: true },
    { label: "Sports", icon: "sports", selected: true },
    { label: "Food & drink", icon: "food", selected: true },
    { label: "Conferences", icon: "conference", selected: false },
    { label: "Travel", icon: "travel", selected: false },
  ],
  notifications: [
    {
      label: "Event reminders",
      description: "Get a reminder 24 hours before an event",
      enabled: true,
    },
    {
      label: "Itinerary updates",
      description: "Be notified when your plans change",
      enabled: true,
    },
    {
      label: "Recommendations",
      description: "Weekly picks based on your interests",
      enabled: false,
    },
  ],
};
