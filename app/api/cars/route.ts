import { NextResponse } from "next/server";
import dbConnect from "../../../lib/mongodb";
import Car from "../../../models/Car";

export async function GET() {
  await dbConnect();
  const cars = await Car.find({});
  return NextResponse.json(cars);
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    const { Name, Price } = body;
    
    if (!Name || !Price) {
      return NextResponse.json(
        { error: "Name and Price are required" },
        { status: 400 }
      );
    }
    
    const car = await Car.create({ Name, Price });
    return NextResponse.json(car, { status: 201 });
  } catch (error) {
    console.error("Error creating car:", error);
    return NextResponse.json(
      { error: "Failed to create car" },
      { status: 500 }
    );
  }
}
