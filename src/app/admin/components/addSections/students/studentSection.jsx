import React, { useState } from 'react';
import { PenSquare, ArrowUpDown, Plus } from 'lucide-react'; // Added Plus icon
import { AddStudent } from './addStudent';
import { StudentList } from './studentList';
import { useStudents } from './useStudents'; // Your custom hook
import { Toaster } from 'react-hot-toast';
import { ReorderStudentsModal } from '@/components/ReorderStudentsModal';

export const StudentSection = () => {
  const [isReorderOpen, setIsReorderOpen] = useState(false);

  // Destructure everything from your custom hook
  const {
    students,
    isLoading,
    error,
    editingStudent,
    isModalOpen,
    handleEdit,
    handleDelete,
    handleSaved,    // This likely refreshes data inside the hook
    fetchStudents,  // This is the function to reload data from API
    openModal,
    closeModal
  } = useStudents();

  return (
    <section>
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <PenSquare className="w-6 h-6" />
          Students Management
        </h2>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => setIsReorderOpen(true)}
            className="btn btn-outline btn-sm gap-2"
            disabled={isLoading || students.length === 0}
          >
            <ArrowUpDown className="w-4 h-4" />
            Reorder
          </button>

          <button className="btn btn-primary btn-sm gap-2" onClick={openModal}>
            <Plus className="w-4 h-4" />
            New Student
          </button>
        </div>
      </div>

      {/* Content Section */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="mt-4 text-gray-500">Loading students...</p>
        </div>
      ) : error ? (
        <div className="text-center py-8 border border-error/20 rounded-lg bg-error/5">
          <p className="text-error font-medium">{error}</p>
          <button onClick={fetchStudents} className="btn btn-sm btn-outline btn-error mt-4">
            Try Again
          </button>
        </div>
      ) : (
        <StudentList
          students={students}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <AddStudent
          isOpen={isModalOpen}
          onClose={closeModal}
          editingStudent={editingStudent}
          onStudentSaved={() => {
            handleSaved();
            // handleSaved usually closes modal and refetches. 
            // If not, you can call fetchStudents() here too.
          }}
        />
      )}

      {/* Reorder Modal */}
      <ReorderStudentsModal
        isOpen={isReorderOpen}
        onClose={() => setIsReorderOpen(false)}
        students={students}
        onOrderSaved={fetchStudents} // Use the hook's fetch function to refresh list
      />

      <Toaster position="bottom-right" />
    </section>
  );
};