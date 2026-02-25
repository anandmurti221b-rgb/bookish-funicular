"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Car = {
  _id: string;
  Name: string;
  Price: number;
};

export default function Home() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ Name: "", Price: "" });
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<string | null>(null);
  const router = useRouter();

  // Check authentication on mount
  useEffect(() => {
    const authenticatedUser = localStorage.getItem("authenticatedUser");
    if (!authenticatedUser) {
      router.push("/login");
    } else {
      setUser(authenticatedUser);
    }
  }, [router]);

  useEffect(() => {
    const getCars = async () => {
      try {
        const res = await fetch(`/api/cars`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch cars");
        }

        const data = await res.json();
        setCars(data);
      } catch (error) {
        console.error("Error fetching cars:", error);
      } finally {
        setLoading(false);
      }
    };

    getCars();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(`/api/cars`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Name: formData.Name,
          Price: Number(formData.Price),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to add car");
      }

      const newCar = await res.json();
      setCars([...cars, newCar]);
      setFormData({ Name: "", Price: "" });
      alert("Car added successfully!");
    } catch (error) {
      console.error("Error adding car:", error);
      alert("Failed to add car");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authenticatedUser");
    router.push("/login");
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header with User Info */}
        <div className="flex items-center justify-between mb-12 bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div>
            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600 mb-2">
              🚗 Cars Collection
            </h1>
            <p className="text-gray-600">
              Welcome back, <span className="font-bold text-blue-600">{user}</span>! 👋
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-all duration-200 hover:shadow-lg"
          >
            🚪 Logout
          </button>
        </div>

        {/* Add Car Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-10 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Car</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label 
                htmlFor="name" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Car Name
              </label>
              <input
                id="name"
                type="text"
                value={formData.Name}
                onChange={(e) =>
                  setFormData({ ...formData, Name: e.target.value })
                }
                required
                placeholder="e.g., Toyota Camry"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-gray-50"
              />
            </div>

            <div>
              <label 
                htmlFor="price" 
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Price (₹)
              </label>
              <input
                id="price"
                type="number"
                value={formData.Price}
                onChange={(e) =>
                  setFormData({ ...formData, Price: e.target.value })
                }
                required
                placeholder="e.g., 2500000"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-gray-50"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200 transform ${
                submitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 hover:shadow-lg hover:scale-105 cursor-pointer"
              }`}
            >
              {submitting ? (
                <span className="flex items-center justify-center">
                  <span className="animate-spin mr-2">⟳</span> Adding...
                </span>
              ) : (
                "✓ Add Car"
              )}
            </button>
          </form>
        </div>

        {/* Cars List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Cars List</h2>
            <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-semibold">
              {cars.length}
            </span>
          </div>

          {cars.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-200">
              <p className="text-gray-500 text-lg">No cars yet. Add one to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cars.map((car) => (
                <div
                  key={car._id}
                  className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 border border-gray-200 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {car.Name}
                    </h3>
                    <span className="text-2xl">🚙</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-gray-600 text-sm mb-2">Price</p>
                    <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600">
                      ₹{car.Price ? Number(car.Price).toLocaleString("en-IN") : "N/A"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}