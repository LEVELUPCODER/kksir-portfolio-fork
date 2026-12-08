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
  ResearchPaper,
  FundedProject,
  Conference,
  Award,
  OpinionPiece,
} from '../../../models/models';
import { DEFAULT_PROFILE } from '../../../utils/defaultProfile';

export async function GET() {
  try {
    await connectDB();

    let profile = await Profile.findOne({});
    if (!profile) {
      profile = new Profile({ ...DEFAULT_PROFILE });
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
      researchPapers = [],
      projects = [],
      conferences = [],
      awards = [],
      opinionPieces = [],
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
      ResearchPaper.find({}).sort({ publishedAt: -1, createdAt: -1 }).catch(() => []),
      FundedProject.find({}).sort({ createdAt: -1 }).catch(() => []),
      Conference.find({}).sort({ date: -1, createdAt: -1 }).catch(() => []),
      Award.find({}).sort({ date: -1, createdAt: -1 }).catch(() => []),
      OpinionPiece.find({}).sort({ createdAt: -1 }).catch(() => []),
    ]);

    const students = (studentsRaw || []).map((student) => {
      const studentObj = typeof student?.toObject === 'function' ? student.toObject() : (student || {});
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
      researchPapers,
      projects,
      conferences,
      awards,
      opinionPieces,
    };

    return NextResponse.json({ success: true, data: portfolioData });
  } catch (error) {
    console.error('Portfolio fetch error:', error);
    // Return a fallback profile so the frontend can still render gracefully
    return NextResponse.json({
      success: true,
      data: {
        user: { ...DEFAULT_PROFILE },
        blogPosts: [],
        teachingExperiences: [],
        students: [],
        photos: [],
        videos: [],
        photoEvents: [],
        videoEvents: [],
        researchPapers: [],
        projects: [],
        conferences: [],
        awards: [],
        opinionPieces: [],
      },
      warning: error.message,
    });
  }
}
