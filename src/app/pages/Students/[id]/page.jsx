'use client'

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ChevronRight,
    ChevronLeft,
    BookOpen,
    Calendar,
    User,
    Award,
    ExternalLink,
    FileText,
    University
} from 'lucide-react'

const StudentDetailPage = () => {
    const params = useParams()
    const router = useRouter()
    const [student, setStudent] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchStudent = async () => {
            // Safety check: ensure ID exists before fetching
            if (!params?.id) return;

            try {
                setLoading(true);
                // Debugging: Check console to see if ID is correct
                console.log("Fetching student with ID:", params.id);

                const response = await fetch(`/api/students/${params.id}`);

                if (!response.ok) {
                    throw new Error(`Error: ${response.status} ${response.statusText}`);
                }

                const data = await response.json();

                // Check if data actually contains student info
                if (!data) {
                    throw new Error('Student data is empty');
                }

                setStudent(data);
            } catch (err) {
                console.error('Failed to fetch student:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchStudent();
    }, [params?.id])

    // 1. Loading State
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-16 h-16 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
            </div>
        )
    }

    // 2. Error / Not Found State
    if (error || !student) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Student Not Found</h2>
                    <p className="text-gray-500 mb-6">
                        {error ? 'There was an issue loading the profile.' : 'We could not find the student you are looking for.'}
                    </p>
                    <button
                        onClick={() => router.back()}
                        className="px-6 py-2 bg-[#0891B2] hover:bg-[#06b6d4] text-white rounded-lg transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        )
    }

    // 3. Main Content
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <main className="container mx-auto px-4 sm:px-6 py-8 max-w-5xl">

                {/* Navigation / Breadcrumb */}
                <nav className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-2 text-sm text-gray-600 overflow-hidden">
                        <Link href="/" className="hover:text-[#0284C7] transition-colors whitespace-nowrap">Home</Link>
                        <ChevronRight className="w-4 h-4 flex-shrink-0" />
                        <Link href="/pages/Students" className="hover:text-[#0284C7] transition-colors whitespace-nowrap">Students</Link>
                        <ChevronRight className="w-4 h-4 flex-shrink-0" />
                        <span className="text-[#0284C7] font-medium truncate">{student.name_of_student}</span>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#0891B2] transition-colors whitespace-nowrap ml-2"
                    >
                        <ChevronLeft className="w-4 h-4" /> Back
                    </button>
                </nav>

                {/* Profile Header Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8"
                >
                    <div className="flex flex-col md:flex-row">
                        {/* Image Section */}
                        <div className="w-full md:w-1/3 h-72 md:h-auto relative bg-slate-100">
                            {student.image_url ? (
                                <img
                                    src={student.image_url}
                                    alt={student.name_of_student}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-[#0891B2]">
                                    <span className="text-7xl text-white font-bold opacity-50">
                                        {student.name_of_student?.charAt(0)}
                                    </span>
                                </div>
                            )}
                            {/* Overlay Status Badge */}
                            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-semibold border border-white/20 shadow-sm">
                                {student.current_status || 'Alumni'}
                            </div>
                        </div>

                        {/* Info Section */}
                        <div className="w-full md:w-2/3 p-6 md:p-8 flex flex-col justify-center">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0284C7] text-xs font-bold uppercase tracking-wider">
                                    {student.student_type} Student
                                </span>
                                <span className="flex items-center gap-1 text-xs text-gray-500 font-medium">
                                    <Calendar className="w-3 h-3" />
                                    Class of {student.completion_year}
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                {student.name_of_student}
                            </h1>

                            <div className="space-y-4 mb-2">
                                <div className="flex items-start gap-3">
                                    <BookOpen className="w-5 h-5 text-[#0891B2] mt-1 flex-shrink-0" />
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Research Topic</h3>
                                        <p className="text-gray-800 font-medium leading-relaxed">
                                            {student.research_topic}
                                        </p>
                                    </div>
                                </div>

                                {student.co_supervisor && (
                                    <div className="flex items-center gap-3">
                                        <User className="w-5 h-5 text-[#0891B2] flex-shrink-0" />
                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Co-Supervisor</h3>
                                            <p className="text-gray-800">{student.co_supervisor}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Publications Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-[#0284C7] rounded-lg text-white">
                            <Award className="w-6 h-6" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Published Research</h2>
                    </div>

                    <div className="space-y-4">
                        {/* Logic: If array exists AND has items, show them. Else, show message. */}
                        {student.publications && student.publications.length > 0 ? (
                            student.publications.map((pub, index) => (
                                <div
                                    key={index}
                                    className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group relative overflow-hidden"
                                >
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-200 group-hover:bg-[#0891B2] transition-colors"></div>

                                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                                        <div className="flex-1">
                                            <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-[#0284C7] transition-colors">
                                                {pub.title}
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                                {pub.journal_or_conference && (
                                                    <div className="flex items-center gap-1.5">
                                                        <University className="w-4 h-4 text-[#0891B2]" />
                                                        <span className="font-medium italic">{pub.journal_or_conference}</span>
                                                    </div>
                                                )}
                                                {pub.year && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Calendar className="w-4 h-4 text-[#0891B2]" />
                                                        <span>{pub.year}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {pub.paper_link && (
                                            <a
                                                href={pub.paper_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-[#0284C7] font-medium rounded-lg hover:bg-[#0284C7] hover:text-white transition-all duration-300 border border-slate-200 hover:border-[#0284C7] group-hover:shadow-sm whitespace-nowrap self-start"
                                            >
                                                <FileText className="w-4 h-4" />
                                                Read Paper
                                                <ExternalLink className="w-3 h-3" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            /* REQUIRED MESSAGE WHEN NO PAPERS EXIST */
                            <div className="bg-white rounded-xl p-8 text-center border border-dashed border-gray-300">
                                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-lg text-gray-500 font-medium">
                                    No research paper is published by the student
                                </p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </main>
        </div>
    )
}

export default StudentDetailPage