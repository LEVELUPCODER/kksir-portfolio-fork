"use client"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ChevronRight, Users, GraduationCap } from "lucide-react"
import Link from "next/link"
import { useUser } from "@/app/Provider"

const StudentsPage = () => {
  const { userData, isLoading } = useUser()
  const [activeTab, setActiveTab] = useState("phd")
  const [filteredStudents, setFilteredStudents] = useState([])

  useEffect(() => {
    if (userData?.students) {
      const filtered = userData.students.filter(student => {
        if (activeTab === "bachelor") return student.degree_type?.toLowerCase() === "bachelor"
        if (activeTab === "masters") return student.degree_type?.toLowerCase() === "masters"
        if (activeTab === "phd") return student.degree_type?.toLowerCase() === "phd"
        return false
      }).sort((a, b) => Number(b.completion_year || 0) - Number(a.completion_year || 0))
      
      setFilteredStudents(filtered)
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
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all duration-300 ${
                  activeTab === tab.id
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                {filteredStudents.map((student, index) => (
                  <motion.div
                    key={student._id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-br from-white to-slate-50 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200"
                  >
                    <div className="p-4 sm:p-5">
                      {/* Student Name */}
                      <h4 className="text-base sm:text-lg font-bold text-[#064A6E] mb-2 line-clamp-2">
                        {student.name_of_student || "N/A"}
                      </h4>

                      {/* Research Topic */}
                      <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-3">
                        {student.research_topic || "No research topic provided"}
                      </p>

                      {/* Details */}
                      <div className="space-y-2">
                        {student.completion_year && (
                          <div className="flex items-center gap-2 text-xs sm:text-sm">
                            <span className="text-gray-500">Year:</span>
                            <span className="font-semibold text-[#0284C7]">{student.completion_year}</span>
                          </div>
                        )}
                        
                        {student.current_status && (
                          <div className="flex items-center gap-2 text-xs sm:text-sm">
                            <span className="text-gray-500">Status:</span>
                            <span className="font-medium text-gray-700">{student.current_status}</span>
                          </div>
                        )}

                        {student.co_supervisor && (
                          <div className="text-xs sm:text-sm">
                            <span className="text-gray-500">Co-supervisor: </span>
                            <span className="text-gray-700">{student.co_supervisor}</span>
                          </div>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="mt-4 pt-3 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                            {student.degree_type}
                          </span>
                          <GraduationCap className="w-5 h-5 text-[#0284C7] opacity-50" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default StudentsPage
