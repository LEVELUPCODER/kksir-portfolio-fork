


"use client"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ChevronRight, ChevronLeft, Users, GraduationCap } from "lucide-react"
import Link from "next/link"
import { useUser } from "@/app/Provider"
import { trackStudentView } from "@/hooks/useAnalytics"
import { useSearchParams } from "next/navigation"

const StudentsPage = () => {
  const { userData, isLoading } = useUser()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(tabParam || "phd")
  const [filteredStudents, setFilteredStudents] = useState([])
  const [currentPage, setCurrentPage] = useState(0)
  const itemsPerPage = 6


  useEffect(() => {
    if (tabParam && ['phd', 'masters', 'bachelor'].includes(tabParam)) {
      setActiveTab(tabParam)
    }
  }, [tabParam])




  useEffect(() => {
    if (userData?.students) {
      const filtered = userData.students.filter(student => {
        if (activeTab === "bachelor") return student.degree_type?.toLowerCase() === "bachelor"
        if (activeTab === "masters") return student.degree_type?.toLowerCase() === "masters"
        if (activeTab === "phd") return student.degree_type?.toLowerCase() === "phd"
        return false
      }).sort((a, b) => {

        const orderA = a.order !== undefined && a.order !== null ? a.order : 999999;
        const orderB = b.order !== undefined && b.order !== null ? b.order : 999999;

        if (orderA !== orderB) {
          return orderA - orderB;
        }


        return Number(b.completion_year || 0) - Number(a.completion_year || 0);
      })

      setFilteredStudents(filtered)
      setCurrentPage(0)
    }
  }, [userData, activeTab])

  const tabs = [
    { id: "phd", label: "PhD Students", icon: GraduationCap },
    { id: "masters", label: "Masters Students", icon: GraduationCap },
    { id: "bachelor", label: "Bachelor Students", icon: Users }
  ]

  if (isLoading || !userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="w-16 h-16 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Calculate total pages
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-10 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
          <Link href="/" className="hover:text-[#0284C7] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-[#0284C7] font-medium">Students</span>
        </nav>

        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8"
        >
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-black mb-2">Students</h1>
          <div className="h-[3px] w-16 sm:w-20 md:w-24 bg-[#0284C7] rounded-full mb-3 sm:mb-4"></div>
          <p className="text-sm sm:text-base text-gray-600">Academic supervision and mentorship</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 sm:gap-4 mb-6 sm:mb-8">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all duration-300 ${activeTab === tab.id
                  ? "bg-[#0284C7] text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                  }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-sm sm:text-base">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Students Grid */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 text-[#064A6E]">
              {tabs.find(t => t.id === activeTab)?.label}
            </h3>

            {filteredStudents.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No {activeTab} students found</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                  {filteredStudents
                    .slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)
                    .map((student, index) => (

                      <Link
                        href={`/pages/Students/${student._id}`}
                        key={student._id || index}
                        onClick={() => trackStudentView(student._id, student.name_of_student, student.degree_type)}
                      >
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="h-full bg-gradient-to-br from-white to-slate-50 rounded-lg shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 overflow-hidden border border-gray-200 cursor-pointer"
                        >
                          {/* Student Image */}
                          <div className="w-full h-40 sm:h-48 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                            {student.image_url ? (
                              <img
                                src={student.image_url}
                                alt={student.name_of_student}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#0891B2] flex items-center justify-center">
                                <span className="text-white text-2xl sm:text-3xl font-bold">
                                  {student.name_of_student?.charAt(0)?.toUpperCase() || '?'}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Student Info */}
                          <div className="p-4 sm:p-5">
                            <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
                              <h4 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-1">
                                {student.name_of_student || "N/A"}
                              </h4>
                              <span className="px-2 sm:px-3 py-1 bg-[#0891B2] text-white text-xs font-semibold rounded-full whitespace-nowrap flex-shrink-0">
                                {student.completion_year || "Ongoing"}
                              </span>
                            </div>

                            <div className="space-y-2">
                              <div>
                                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Research Topic</p>
                                <p className="text-xs sm:text-sm text-gray-700 line-clamp-2">
                                  {student.research_topic || "No research topic provided"}
                                </p>
                              </div>

                              {/* Link Indicator */}
                              <div className="pt-2 mt-2 border-t border-gray-200 flex justify-between items-center">
                                <span className="text-xs text-[#0284C7] font-semibold">View Profile & Publications</span>
                                <ChevronRight className="w-4 h-4 text-[#0284C7]" />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </Link>
                    ))}
                </div>

                {/* --- RESTORED PAGINATION SECTION --- */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 flex-wrap mt-8">
                    <button
                      onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                      disabled={currentPage === 0}
                      className="px-2 sm:px-3 py-1 text-sm border border-gray-300 rounded bg-white text-gray-700 hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center touch-manipulation transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i)}
                        className={`px-3 py-1 text-sm border border-gray-300 rounded cursor-pointer transition-colors touch-manipulation font-medium ${currentPage === i
                          ? "bg-[#0891B2] text-white border-[#0891B2]"
                          : "bg-white text-gray-700 hover:bg-gray-200"
                          }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                      disabled={currentPage === totalPages - 1}
                      className="px-2 sm:px-3 py-1 text-sm border border-gray-300 rounded bg-white text-gray-700 hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center touch-manipulation transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
                {/* ----------------------------------- */}

              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default StudentsPage