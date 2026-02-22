
import mongoose from 'mongoose';

// ==========================================
// 1. PROFILE MODEL
// ==========================================
const ProfileSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 100 },
  bannerImages: [{ type: String }],
  bio: { type: String },
  location: { type: String, maxlength: 100 },
  linkedIn: { type: String, maxlength: 255 },
  phoneNumber: { type: String, maxlength: 15 },
  designation1: { type: String, maxlength: 255 },
  designation2: { type: String, maxlength: 255 },
  designation3: { type: String, maxlength: 255 },
  nameFont: { type: String, default: 'Merriweather' },
  overallFont: { type: String, default: 'Merriweather' }
}, { timestamps: true });

export const Profile = (mongoose.models && mongoose.models.Profile) || mongoose.model('Profile', ProfileSchema);


// ==========================================
// 2. STUDENT MODEL (Updated)
// ==========================================

export const STUDENT_TYPES = ['bachelor', 'masters', 'phd'];

// Sub-schema for papers
const PublicationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  journal_or_conference: {
    type: String,
    default: "Pending"
  },
  year: {
    type: String
  },
  paper_link: {
    type: String,
    trim: true
  }
}, { _id: false });

const StudentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  research_topic: { type: String, required: true },
  name_of_student: { type: String, required: true },
  completion_year: { type: String, required: true },
  heading: { type: String, required: true },
  student_type: { type: String, required: true, enum: STUDENT_TYPES },
  current_status: { type: String },
  co_supervisor: { type: String },
  image_url: { type: String },



  order: {
    type: Number,
    default: 0 // New students appear at the top/bottom depending on sort
  },

  // The Array of Publications
  publications: {
    type: [PublicationSchema],
    default: []
  }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

StudentSchema.virtual('degree_type').get(function () {
  return this.student_type;
});

export const Student = (mongoose.models && mongoose.models.Student) || mongoose.model('Student', StudentSchema);


// ==========================================
// 3. BLOG & CONTENT MODELS
// ==========================================

// Blog Post
const BlogPostSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  content: { type: String, required: true },
  imageUrl: { type: String },
  mediaFiles: [{
    type: { type: String, enum: ['image', 'video'], required: true },
    url: { type: String, required: true },
    filename: { type: String },
    size: { type: Number },
    mimeType: { type: String }
  }]
}, { timestamps: true });

export const BlogPost = (mongoose.models && mongoose.models.BlogPost) || mongoose.model('BlogPost', BlogPostSchema);

// Opinion Piece
const OpinionPieceSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  content: { type: String, required: true },
  imageUrl: { type: String },
  mediaFiles: [{
    type: { type: String, enum: ['image', 'video'], required: true },
    url: { type: String, required: true },
    filename: { type: String },
    size: { type: Number },
    mimeType: { type: String }
  }]
}, { timestamps: true });

export const OpinionPiece = (mongoose.models && mongoose.models.OpinionPiece) || mongoose.model('OpinionPiece', OpinionPieceSchema);


// ==========================================
// 4. ACADEMIC & EVENTS MODELS
// ==========================================

// Meeting Request
const MeetingRequestSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 100 },
  subject: { type: String, required: true, maxlength: 200 },
  message: { type: String, required: true },
  preferredDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

export const MeetingRequest = (mongoose.models && mongoose.models.MeetingRequest) || mongoose.model('MeetingRequest', MeetingRequestSchema);

// Teaching Experience
const TeachingExperienceSchema = new mongoose.Schema({
  subject: { type: String, required: true, maxlength: 200 },
  institution: { type: String, required: true, maxlength: 200 },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
}, { timestamps: true });

export const TeachingExperience = (mongoose.models && mongoose.models.TeachingExperience) || mongoose.model('TeachingExperience', TeachingExperienceSchema);

// Photo Event & Gallery
const PhotoEventSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 200 },
  description: { type: String, maxlength: 2000 },
  startDate: { type: Date },
  endDate: { type: Date },
}, { timestamps: true });

export const PhotoEvent = (mongoose.models && mongoose.models.PhotoEvent) || mongoose.model('PhotoEvent', PhotoEventSchema);

const PhotoSchema = new mongoose.Schema({
  caption: { type: String },
  date: { type: Date, default: Date.now },
  imageUrl: { type: String, required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'PhotoEvent', default: null },
}, { timestamps: true });

export const Photo = (mongoose.models && mongoose.models.Photo) || mongoose.model('Photo', PhotoSchema);

// Video Event & Gallery
const VideoEventSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 200 },
  description: { type: String, maxlength: 2000 },
  startDate: { type: Date },
  endDate: { type: Date },
}, { timestamps: true });

export const VideoEvent = (mongoose.models && mongoose.models.VideoEvent) || mongoose.model('VideoEvent', VideoEventSchema);

const VideoSchema = new mongoose.Schema({
  title: { type: String, maxlength: 200 },
  date: { type: Date, default: Date.now },
  videoUrl: { type: String },
  youtubeUrl: { type: String },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'VideoEvent', default: null },
}, { timestamps: true });

export const Video = (mongoose.models && mongoose.models.Video) || mongoose.model('Video', VideoSchema);


// ==========================================
// 5. RESEARCH & AWARDS MODELS
// ==========================================

// Research Paper (General)
const ResearchPaperSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 500 },
  description: { type: String },
  category: {
    type: String,
    enum: ['International Journal Papers', 'International Conference Papers', 'Books'],
    required: true
  },
  journalOrConference: { type: String, maxlength: 500 },
  volume: { type: String },
  pages: { type: String },
  publishedAt: { type: Date, required: true },
  pdfUrl: { type: String },
  externalLink: { type: String },
  authors: [{ type: String }],
  // --- NEW ADDITION ---
  related_students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }]


}, { timestamps: true });

export const ResearchPaper = (mongoose.models && mongoose.models.ResearchPaper) || mongoose.model('ResearchPaper', ResearchPaperSchema);

// Conference
const ConferenceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, maxlength: 200 },
  location: { type: String, maxlength: 200 },
  date: { type: Date, required: true },
  paperPresented: { type: Boolean, default: false },
  description: { type: String, maxlength: 3000 },
  links: [{ type: String }],
}, { timestamps: true });

export const Conference = (mongoose.models && mongoose.models.Conference) || mongoose.model('Conference', ConferenceSchema);

// Award
const AwardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 200 },
  organization: { type: String, maxlength: 200 },
  date: { type: Date, required: true },
  description: { type: String, maxlength: 3000 },
  links: [{ type: String }],
}, { timestamps: true });

export const Award = (mongoose.models && mongoose.models.Award) || mongoose.model('Award', AwardSchema);

// Funded Project
const FundedProjectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 500 },
  role: { type: String, maxlength: 100 },
  fundingAgency: { type: String, required: true, maxlength: 300 },
  amount: { type: String, maxlength: 100 },
  duration: { type: String, maxlength: 100 },
  projectType: { type: String, enum: ['Sponsored', 'International', 'Other'], default: 'Sponsored' },
  description: { type: String, maxlength: 3000 },
  collaborators: { type: String, maxlength: 500 },
  status: { type: String, enum: ['Ongoing', 'Completed', 'Pending'], default: 'Ongoing' },
  links: [{ type: String }]
}, { timestamps: true });

export const FundedProject = (mongoose.models && mongoose.models.FundedProject) || mongoose.model('FundedProject', FundedProjectSchema);


// ==========================================
// 6. ANALYTICS MODEL
// ==========================================

export const EVENT_TYPES = ['page_view', 'page_exit', 'blog_view', 'video_play', 'paper_view', 'photo_view', 'student_view', 'conference_view', 'award_view', 'opinion_view'];
export const DEVICE_TYPES = ['mobile', 'tablet', 'desktop'];

const AnalyticsEventSchema = new mongoose.Schema({
  eventType: { type: String, required: true, enum: EVENT_TYPES },
  resourceId: { type: String },
  resourceTitle: { type: String },
  resourceType: { type: String },
  pagePath: { type: String, required: true },
  pageTitle: { type: String },
  pageViewId: { type: String, index: true },
  sessionId: { type: String, required: true, index: true },
  ipHash: { type: String },
  userAgent: { type: String },
  referrer: { type: String },
  country: { type: String },
  device: { type: String, enum: DEVICE_TYPES },
  browser: { type: String },
  os: { type: String },
  duration: { type: Number, default: 0 },
  scrollDepth: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

AnalyticsEventSchema.index({ eventType: 1, timestamp: -1 });
AnalyticsEventSchema.index({ pagePath: 1, timestamp: -1 });
AnalyticsEventSchema.index({ resourceId: 1 });
AnalyticsEventSchema.index({ pageViewId: 1, eventType: 1 });

export const AnalyticsEvent = (mongoose.models && mongoose.models.AnalyticsEvent) || mongoose.model('AnalyticsEvent', AnalyticsEventSchema);