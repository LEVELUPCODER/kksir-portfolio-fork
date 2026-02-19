// src/app/api/photo-events/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/utils/db';
import { PhotoEvent } from '@/models/models';

export async function GET() {
  try {
    await connectDB();
    const events = await PhotoEvent.find({}).sort({ startDate: -1, createdAt: -1 });
    return NextResponse.json(events);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch photo events' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const data = await request.json();
    const event = new PhotoEvent(data);
    await event.save();
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create photo event' }, { status: 500 });
  }
}