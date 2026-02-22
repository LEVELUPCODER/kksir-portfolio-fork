import { NextResponse } from 'next/server';

import connectDB from '../../../utils/db';
import {
  Profile,
  BlogPost,
  TeachingExperience,
  Student,
  Photo,
  Video,
  PhotoEvent,
  VideoEvent,
} from '../../../models/models';

export async function GET() {
  try {
    await connectDB();

    let profile = await Profile.findOne({});
    if (!profile) {
      profile = new Profile({
        name: 'Professor Name',
        email: 'professor@university.edu',
        bio: '',
        location: '',
        linkedIn: '',
        profileImage: '',
      });
      await profile.save();
    }

    const [
      blogPosts = [],
      teachingExperiences = [],
      studentsRaw = [],
      photos = [],
      videos = [],
      photoEvents = [],
      videoEvents = [],
    ] = await Promise.all([
      BlogPost.find({}).sort({ createdAt: -1 }).catch(() => []),
      TeachingExperience.find({}).sort({ startDate: -1 }).catch(() => []),
      Student.find({}).sort({ createdAt: -1 }).catch(() => []),
      Photo.find({})
        .populate('event', 'name description startDate endDate')
        .sort({ date: -1, createdAt: -1 })
        .catch(() => []),
      Video.find({})
        .populate('event', 'name description startDate endDate')
        .sort({ date: -1, createdAt: -1 })
        .catch(() => []),
      PhotoEvent.find({}).sort({ startDate: -1, createdAt: -1 }).catch(() => []),
      VideoEvent.find({}).sort({ startDate: -1, createdAt: -1 }).catch(() => []),
    ]);

    const students = studentsRaw.map((student) => {
      const studentObj = student.toObject();
      studentObj.degree_type = studentObj.student_type;
      return studentObj;
    });

    const portfolioData = {
      user: profile,
      blogPosts,
      teachingExperiences,
      students,
      photos,
      videos,
      photoEvents,
      videoEvents,
    };

    return NextResponse.json({ success: true, data: portfolioData });
  } catch (error) {
    console.error('Portfolio fetch error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error', error: error.message },
      { status: 500 }
    );
  }
}