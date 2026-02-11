"use client"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ChevronRight, FileText, Calendar, Users, ExternalLink, Download, ArrowLeft } from "lucide-react"
import Link from "next/link"

const ResearchPaperDetail = () => {
  const params = useParams()
  const router = useRouter()
  const [paper, setPaper] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPaper = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/research-papers/${params.id}`)
        if (!response.ok) {
          throw new Error('Paper not found')
        }
        const data = await response.json()
        setPaper(data)
      } catch (err) {
        console.error('Error fetching paper:', err)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    if (params.id) {
      fetchPaper()
    }
  }, [params.id])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="w-16 h-16 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (error || !paper) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-10 max-w-4xl">
          <div className="text-center py-20">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Paper Not Found</h2>
            <p className="text-gray-600 mb-6">The research paper you're looking for doesn't exist.</p>
            <Link href="/pages/ResearchPublications" className="text-[#0891B2] hover:underline">
              ← Back to Publications
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-10 max-w-5xl">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
          <Link href="/" className="hover:text-[#0284C7] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
          <Link href="/pages/ResearchPublications" className="hover:text-[#0284C7] transition-colors">
            Research Publications
          </Link>
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-[#0284C7] font-medium truncate">{paper.category}</span>
        </nav>

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-[#0891B2] transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Publications</span>
        </button>

        {/* Paper Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
        >
          {/* Category Badge */}
          <div className="bg-gradient-to-r from-[#0891B2] to-[#0284C7] px-6 py-3">
            <span className="text-white text-sm font-semibold uppercase tracking-wide">
              {paper.category}
            </span>
          </div>

          <div className="p-6 sm:p-8 md:p-10">
            {/* Title */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {paper.title}
            </h1>

            {/* Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 pb-8 border-b border-gray-200">
              {/* Authors */}
              {paper.authors && paper.authors.length > 0 && (
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-[#0891B2] mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Authors</p>
                    <p className="text-sm text-gray-600">{paper.authors.join(', ')}</p>
                  </div>
                </div>
              )}

              {/* Publication Date */}
              {paper.publishedAt && (
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-[#0891B2] mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Published</p>
                    <p className="text-sm text-gray-600">
                      {new Date(paper.publishedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              )}

              {/* Journal/Conference */}
              {paper.journalOrConference && (
                <div className="flex items-start gap-3 md:col-span-2">
                  <FileText className="w-5 h-5 text-[#0891B2] mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">
                      {paper.category?.includes('Journal') ? 'Journal' : 'Conference'}
                    </p>
                    <p className="text-sm text-gray-600">{paper.journalOrConference}</p>
                  </div>
                </div>
              )}

              {/* Volume & Pages */}
              {(paper.volume || paper.pages) && (
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-[#0891B2] mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Publication Details</p>
                    <p className="text-sm text-gray-600">
                      {paper.volume && `Volume ${paper.volume}`}
                      {paper.volume && paper.pages && ' | '}
                      {paper.pages && `Pages ${paper.pages}`}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Description/Abstract */}
            {paper.description && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Abstract</h2>
                <div className="prose prose-sm sm:prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{paper.description}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-200">
              {paper.pdfUrl && (
                <a
                  href={paper.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 bg-[#0891B2] text-white rounded-lg hover:bg-[#0284C7] transition-colors font-medium shadow-md hover:shadow-lg"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
              )}
              
              {paper.externalLink && (
                <a
                  href={paper.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 bg-white text-[#0891B2] border-2 border-[#0891B2] rounded-lg hover:bg-[#0891B2] hover:text-white transition-colors font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Article
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

export default ResearchPaperDetail
