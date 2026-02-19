// src/app/api/photo-events/[id]/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/utils/db';
import { PhotoEvent } from '@/models/models';
import { ObjectId } from 'mongodb';

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const data = await request.json();
    const updated = await PhotoEvent.findByIdAndUpdate(new ObjectId(id), data, { new: true });
    if (!updated) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update photo event' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const deleted = await PhotoEvent.findByIdAndDelete(new ObjectId(id));
    if (!deleted) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    // Unlink photos that belonged to this event
    const { Photo } = await import('@/models/models');
    await Photo.updateMany({ event: new ObjectId(id) }, { $set: { event: null } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete photo event' }, { status: 500 });
  }
}