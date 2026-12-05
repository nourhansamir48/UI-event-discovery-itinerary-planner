import { useState } from "react";

import ComponentShowcase from "./pages/ComponentShowcase";
import DashboardPreview from "./pages/DashboardPreview";

function App() {
  const [preview, setPreview] = useState("public");

  return (
    <>
      {preview === "public" ? (
        <ComponentShowcase />
      ) : (
        <DashboardPreview />
      )}

      <div className="fixed bottom-28 right-4 sm:bottom-5 sm:right-5 z-[100] flex gap-1 bg-charcoal p-2 rounded-xl shadow-lg">

        <button
          type="button"
          aria-pressed={preview === "public"}
          onClick={() => {
            setPreview("public");
            window.scrollTo(0, 0);
          }}
          className={`px-4 py-2 rounded-lg text-sm cursor-pointer ${
            preview === "public"
              ? "bg-primary text-white"
              : "text-white hover:bg-gray-700"
          }`}
        >
          Public
        </button>

        <button
          type="button"
          aria-pressed={preview === "dashboard"}
          onClick={() => {
            setPreview("dashboard");
            window.scrollTo(0, 0);
          }}
          className={`px-4 py-2 rounded-lg text-sm cursor-pointer ${
            preview === "dashboard"
              ? "bg-primary text-white"
              : "text-white hover:bg-gray-700"
          }`}
        >
          Dashboard
        </button>

      </div>
    </>
  );
}

export default App;