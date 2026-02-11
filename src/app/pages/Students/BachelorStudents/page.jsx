'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Redirect to unified Students page with Bachelor tab
const BachelorStudents = () => {
  const router = useRouter()
  
  useEffect(() => {
    router.replace('/pages/Students?tab=bachelor')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-16 h-16 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}

export default BachelorStudents
                    </div>

                    {/* Student Info */}
                    <div className="p-4 sm:p-5">
                      <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
                        <h4 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                          {student.name_of_student || "N/A"}
                        </h4>
                        <span className="px-2 sm:px-3 py-1 bg-[#0891B2] text-white text-xs font-semibold rounded-full whitespace-nowrap flex-shrink-0">
                          {student.completion_year || "Ongoing"}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Research Topic</p>
                          <p className="text-xs sm:text-sm text-gray-700 line-clamp-3">
                            {student.research_topic || "N/A"}
                          </p>
                        </div>

                        {student.id && (
                          <div className="pt-2 border-t border-gray-200">
                            <p className="text-xs text-gray-500">Student ID: <span className="font-medium text-gray-700">{student.id}</span></p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {pageCount > 1 && (
                <div className="flex justify-center items-center gap-2 flex-wrap mt-6">
                  <button
                    onClick={() => handlePageChange(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="px-2 sm:px-3 py-1 text-sm border border-gray-300 rounded bg-white text-gray-700 hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center touch-manipulation"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: pageCount }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i)}
                      className={`px-2 sm:px-3 py-1 text-sm border border-gray-300 rounded cursor-pointer transition-colors touch-manipulation ${
                        currentPage === i ? "bg-[#0891B2] text-white" : "bg-white text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(Math.min(pageCount - 1, currentPage + 1))}
                    disabled={currentPage === pageCount - 1}
                    className="px-2 sm:px-3 py-1 text-sm border border-gray-300 rounded bg-white text-gray-700 hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center touch-manipulation"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default BachelorStudents
