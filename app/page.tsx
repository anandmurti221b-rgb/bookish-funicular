"use client";

import { useState, useEffect } from "react";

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

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>Cars Collection</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: "30px" }}>
        <h2>Add New Car</h2>
        <div style={{ marginBottom: "10px" }}>
          <label htmlFor="name" style={{ display: "block", marginBottom: "5px" }}>
            Car Name:
          </label>
          <input
            id="name"
            type="text"
            value={formData.Name}
            onChange={(e) =>
              setFormData({ ...formData, Name: e.target.value })
            }
            required
            style={{
              width: "100%",
              padding: "8px",
              boxSizing: "border-box",
            }}
            placeholder="Enter car name"
          />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <label htmlFor="price" style={{ display: "block", marginBottom: "5px" }}>
            Price (₹):
          </label>
          <input
            id="price"
            type="number"
            value={formData.Price}
            onChange={(e) =>
              setFormData({ ...formData, Price: e.target.value })
            }
            required
            style={{
              width: "100%",
              padding: "8px",
              boxSizing: "border-box",
            }}
            placeholder="Enter price"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "10px 20px",
            backgroundColor: "#0070f3",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: submitting ? "not-allowed" : "pointer",
            opacity: submitting ? 0.6 : 1,
          }}
        >
          {submitting ? "Adding..." : "Add Car"}
        </button>
      </form>

      <div>
        <h2>Cars List</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {cars.map((car) => (
            <li
              key={car._id}
              style={{
                padding: "10px",
                marginBottom: "10px",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
              }}
            >
              <strong>{car.Name}</strong> — ₹{car.Price}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}