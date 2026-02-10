import React, { useState, useMemo } from 'react';
import { Clock, FileEdit, Trash2, Image as ImageIcon, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export const StudentList = ({ students, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showCount, setShowCount] = useState(10);

  const typeLabels = {
    masters: 'Masters',
    phd: 'PhD',
    bachelor: 'Bachelor'
  };

  const filteredStudents = useMemo(() => {
    if (!students?.length) return [];

    return students.filter(student => {
      const name = (student.name_of_student || student.name || '').toLowerCase();
      const topic = (student.research_topic || student.projectTitle || '').toLowerCase();
      const studentType = student.student_type || '';
      const searchLower = searchTerm.toLowerCase();

      const matchesSearch = name.includes(searchLower) || topic.includes(searchLower);
      const matchesType = filterType === 'all' || studentType === filterType;

      return matchesSearch && matchesType;
    });
  }, [students, searchTerm, filterType]);

  const totalPages = Math.ceil(filteredStudents.length / showCount);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * showCount,
    currentPage * showCount
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShowCountChange = (count) => {
    setShowCount(count);
    setCurrentPage(1);
  };

  if (!students?.length) {
    return <p className="italic text-gray-500">No students found</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-base-content/50" />
          <input
            type="text"
            placeholder="Search by name or research topic..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input input-bordered w-full pl-10"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setCurrentPage(1);
            }}
            className="select select-bordered"
          >
            <option value="all">All Types</option>
            <option value="phd">PhD</option>
            <option value="masters">Masters</option>
            <option value="bachelor">Bachelor</option>
          </select>

          <select
            value={showCount}
            onChange={(e) => handleShowCountChange(Number(e.target.value))}
            className="select select-bordered"
          >
            <option value={5}>Show 5</option>
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
          </select>
        </div>
      </div>

      <div className="text-sm text-base-content/60 mb-2">
        Showing {paginatedStudents.length} of {filteredStudents.length} students
        {filteredStudents.length !== students.length && ` (filtered from ${students.length} total)`}
      </div>

      {paginatedStudents.length === 0 ? (
        <p className="text-center py-8 text-base-content/60">No students match your search criteria</p>
      ) : (
        <>
          <div className="space-y-4">
            {paginatedStudents.map(student => {
              const name = student.name_of_student || student.name || 'Unnamed Student';
              const topic = student.research_topic || student.projectTitle || 'Research topic not provided';
              const completionYear = student.completion_year || student.endDate?.split?.('T')?.[0] || 'N/A';
              const heading = student.heading ?? student.id ?? 'N/A';
              const facultyId = student.faculty_id || student.branch || 'N/A';
              const legacyImage = student.imageUrl;
              const imageUrl = student.image_url || legacyImage;
              const studentType = student.student_type || 'N/A';
              const studentTypeLabel = typeof studentType === 'string'
                ? (typeLabels[studentType] || studentType)
                : 'N/A';

              return (
                <div key={student._id} className="card bg-base-300 shadow-lg hover:shadow-xl transition-shadow">
                  <div className="card-body p-4">
                    <div className="flex justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="card-title">{name}</h4>
                          <span className={`badge badge-sm ${
                            studentType === 'phd' ? 'badge-primary' :
                            studentType === 'masters' ? 'badge-secondary' :
                            'badge-accent'
                          }`}>
                            {studentTypeLabel}
                          </span>
                        </div>
                        <p className="text-sm text-base-content/70 mt-1">
                          <span className="font-semibold">Research Topic:</span> {topic}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-base-content/60">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>{completionYear}</span>
                          </div>
                          <span>ID: {student.id ?? 'N/A'}</span>
                          <span>Heading: {heading}</span>
                          {imageUrl && (
                            <div className="flex items-center">
                              <ImageIcon className="w-4 h-4 mr-1" />
                              <span>Has Photo</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn btn-sm btn-ghost btn-square" onClick={() => onEdit(student)}>
                          <FileEdit className="w-4 h-4" />
                        </button>
                        <button className="btn btn-sm btn-ghost btn-square text-error" onClick={() => onDelete(student)}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
              <div className="text-sm text-base-content/60">
                Page {currentPage} of {totalPages}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="btn btn-sm btn-outline"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`btn btn-sm ${currentPage === pageNum ? 'btn-primary' : 'btn-ghost'}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="btn btn-sm btn-outline"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
