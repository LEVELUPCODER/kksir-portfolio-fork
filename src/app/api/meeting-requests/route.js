import { MeetingRequest } from '@/models/models';
import connectDB from '@/utils/db';
import { NextResponse } from 'next/server';

// GET - Fetch all meeting requests (sorted by createdAt descending)
export async function GET() {
  try {
    await connectDB();
    const requests = await MeetingRequest.find({}).sort({ createdAt: -1 });
    return NextResponse.json(requests);
  } catch (error) {
    console.error('Error fetching meeting requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch meeting requests' },
      { status: 500 }
    );
  }
}

// Limits for the public Contact form (anyone can submit it).
const LIMITS = { name: 100, email: 100, subject: 200, message: 5000 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateMeetingRequest(data) {
  if (!data || typeof data !== 'object') return 'Invalid request';
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = data[field];
    if (typeof value !== 'string' || !value.trim()) return `Please fill in your ${field}`;
    if (value.length > max) return `Your ${field} is too long (max ${max} characters)`;
  }
  if (!EMAIL_PATTERN.test(data.email.trim())) return 'Please enter a valid email address';
  if (!data.preferredDate || Number.isNaN(new Date(data.preferredDate).getTime())) {
    return 'Please choose a valid preferred date';
  }
  return null;
}

// POST - Create a new meeting request (public: the Contact page's form)
export async function POST(request) {
  try {
    let data;
    try {
      data = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const problem = validateMeetingRequest(data);
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }

    await connectDB();
    // Only the expected fields are saved; status always starts as pending.
    const newRequest = new MeetingRequest({
      name: data.name.trim(),
      email: data.email.trim(),
      subject: data.subject.trim(),
      message: data.message.trim(),
      preferredDate: new Date(data.preferredDate),
      status: 'pending'
    });
    await newRequest.save();

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    console.error('Error creating meeting request:', error);
    return NextResponse.json(
      { error: 'Failed to create meeting request' },
      { status: 500 }
    );
  }
}
