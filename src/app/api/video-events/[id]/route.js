import { NextResponse } from 'next/server';
import connectDB from '@/utils/db';
import { VideoEvent } from '@/models/models';
import { ObjectId } from 'mongodb';

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const data = await request.json();
    const updated = await VideoEvent.findByIdAndUpdate(new ObjectId(id), data, { new: true });
    if (!updated) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update video event' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const deleted = await VideoEvent.findByIdAndDelete(new ObjectId(id));
    if (!deleted) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    // Unlink videos that belonged to this event
    const { Video } = await import('@/models/models');
    await Video.updateMany({ event: new ObjectId(id) }, { $set: { event: null } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete video event' }, { status: 500 });
  }
}