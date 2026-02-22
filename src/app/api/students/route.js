

import { NextResponse } from 'next/server';
import connectDB from '@/utils/db';
import { Student, STUDENT_TYPES } from '@/models/models';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get('type');

    const filter = {};
    if (typeParam) {
      const normalizedType = typeParam.toLowerCase();
      if (!STUDENT_TYPES.includes(normalizedType)) {
        return NextResponse.json({ error: 'Invalid student type' }, { status: 400 });
      }
      filter.student_type = normalizedType;
    }

    const students = await Student.find(filter)
      .sort({ order: 1, completion_year: -1, createdAt: -1 });
    return NextResponse.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const data = await request.json();

    // DEBUG: Print what the frontend sent
    console.log("Received Payload:", data);

    const rawType = data.student_type;
    const normalizedType = typeof rawType === 'string' ? rawType.toLowerCase() : null;

    if (!normalizedType || !STUDENT_TYPES.includes(normalizedType)) {
      return NextResponse.json({ error: 'Invalid student type' }, { status: 400 });
    }

    // Filter out papers with empty titles to prevent Validation Errors
    let cleanPublications = [];
    if (data.publications && Array.isArray(data.publications)) {
      cleanPublications = data.publications.filter(p => p.title && p.title.trim() !== "");
    }

    const newStudent = new Student({
      ...data,
      student_type: normalizedType,
      publications: cleanPublications // Explicitly set the cleaned array
    });

    await newStudent.save();

    return NextResponse.json(newStudent, { status: 201 });
  } catch (error) {
    // This will print the exact reason (e.g., "Path `title` is required")
    console.error('Error creating student:', error.message);
    return NextResponse.json({ error: error.message || 'Failed to create student' }, { status: 500 });
  }
}