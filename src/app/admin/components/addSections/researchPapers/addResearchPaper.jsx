
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { FileText, Calendar, Link2, BookOpen, Layers, Users, Check, Search, X, GraduationCap, School } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { uploadFile } from '@/utils/uploadFile';
import axios from 'axios';

export const AddResearchPaper = ({ isOpen, onClose, editingPaper, onPaperAdded }) => {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Student Selection State ---
  const [allStudents, setAllStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('phd'); // 'phd' | 'masters' | 'bachelor'
  // ------------------------------

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'International Journal Papers',
    journalOrConference: '',
    volume: '',
    pages: '',
    pdfUrl: '',
    externalLink: '',
    authorsText: '',
    publishedAt: new Date().toISOString().split('T')[0]
  });

  // 1. Fetch all students when modal opens
  useEffect(() => {
    if (isOpen) {
      axios.get('/api/students')
        .then(res => setAllStudents(res.data || []))
        .catch(err => console.error("Failed to load students", err));
    }
  }, [isOpen]);

  // 2. Populate form if editing
  useEffect(() => {
    if (editingPaper) {
      setFormData({
        title: editingPaper.title || '',
        description: editingPaper.description || '',
        category: editingPaper.category || 'International Journal Papers',
        journalOrConference: editingPaper.journalOrConference || '',
        volume: editingPaper.volume || '',
        pages: editingPaper.pages || '',
        pdfUrl: editingPaper.pdfUrl || '',
        externalLink: editingPaper.externalLink || '',
        authorsText: Array.isArray(editingPaper.authors) ? editingPaper.authors.join('\n') : '',
        publishedAt: editingPaper.publishedAt
          ? new Date(editingPaper.publishedAt).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0]
      });

      const existingIds = (editingPaper.related_students || []).map(s =>
        (typeof s === 'object' && s !== null) ? s._id : s
      );
      setSelectedStudentIds(existingIds);
    } else {
      setFormData({
        title: '',
        description: '',
        category: 'International Journal Papers',
        journalOrConference: '',
        volume: '',
        pages: '',
        pdfUrl: '',
        externalLink: '',
        authorsText: '',
        publishedAt: new Date().toISOString().split('T')[0]
      });
      setSelectedStudentIds([]);
      setActiveTab('phd');
    }
  }, [editingPaper]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleStudent = (studentId) => {
    setSelectedStudentIds(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }
    setIsUploading(true);

    try {
      const result = await uploadFile(file, {
        bucketName: 'files',
        folderPath: 'pdfs',
        maxFileSize: 20 * 1024 * 1024
      });
      if (result.success) {
        setFormData((prev) => ({ ...prev, pdfUrl: result.url }));
        toast.success('PDF uploaded successfully!');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload PDF');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.category || !formData.publishedAt) {
      toast.error('Title, category and publication date are required');
      return;
    }

    setIsSubmitting(true);

    const authors = formData.authorsText
      .split(/\n|,/)
      .map(author => author.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      category: formData.category,
      journalOrConference: formData.journalOrConference.trim() || undefined,
      volume: formData.volume.trim() || undefined,
      pages: formData.pages.trim() || undefined,
      publishedAt: formData.publishedAt,
      pdfUrl: formData.pdfUrl.trim() || undefined,
      externalLink: formData.externalLink.trim() || undefined,
      authors,
      related_students: selectedStudentIds
    };

    try {
      if (editingPaper) {
        await axios.put(`/api/research-papers/${editingPaper._id}`, payload);
        toast.success('Research paper updated');
      } else {
        await axios.post('/api/research-papers', payload);
        toast.success('Research paper added');
      }
      onPaperAdded();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to save paper');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // --- FILTER LOGIC ---
  const filteredStudents = allStudents.filter(s => {
    const matchesTab = (s.student_type || 'masters').toLowerCase() === activeTab;
    const matchesSearch = (s.name_of_student || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="card bg-base-100 shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="p-6 pb-2 flex justify-between items-center border-b border-base-content/10">
          <h3 className="text-xl font-bold">
            {editingPaper ? 'Edit Research Paper' : 'Add New Research Paper'}
          </h3>
          <button type="button" onClick={onClose} className="btn btn-sm btn-circle btn-ghost">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="card-body p-6 overflow-y-auto custom-scrollbar">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Title */}
            <div className="form-control w-full">
              <label className="label py-1">
                <span className="label-text text-sm font-semibold">Title</span>
              </label>
              <input
                type="text"
                name="title"
                className="input input-sm input-bordered w-full font-medium"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* --- NEW STUDENT SELECTOR (TABBED) --- */}
            <div className="bg-base-200/50 rounded-xl border border-base-content/10 p-4">
              <label className="label py-0 mb-3">
                <span className="label-text text-sm font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> Tag Student Authors
                </span>
                <span className="badge badge-sm badge-primary">
                  {selectedStudentIds.length} Selected
                </span>
              </label>

              {/* Tabs */}
              <div className="tabs tabs-boxed bg-base-300 mb-3 p-1">
                <a
                  className={`tab tab-sm flex-1 ${activeTab === 'phd' ? 'tab-active bg-primary text-primary-content' : ''}`}
                  onClick={() => setActiveTab('phd')}
                >
                  PhD
                </a>
                <a
                  className={`tab tab-sm flex-1 ${activeTab === 'masters' ? 'tab-active bg-primary text-primary-content' : ''}`}
                  onClick={() => setActiveTab('masters')}
                >
                  Masters
                </a>
                <a
                  className={`tab tab-sm flex-1 ${activeTab === 'bachelor' ? 'tab-active bg-primary text-primary-content' : ''}`}
                  onClick={() => setActiveTab('bachelor')}
                >
                  Bachelor
                </a>
              </div>

              {/* Search Bar */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-2.5 w-4 h-4 opacity-40 pointer-events-none" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab} students...`}
                  className="input input-sm w-full pl-9 bg-base-100 border-base-content/20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Student Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar p-1">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => {
                    const isSelected = selectedStudentIds.includes(student._id || student.id);
                    return (
                      <div
                        key={student._id || student.id}
                        onClick={() => toggleStudent(student._id || student.id)}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer border transition-all select-none text-xs ${isSelected
                          ? 'bg-primary text-primary-content border-primary' // Selected: Primary color + readable content text
                          : 'bg-base-100 text-base-content border-base-content/10 hover:border-primary/50 hover:bg-base-200' // Unselected: Adaptive background + standard text
                          }`}
                      >
                        <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors border ${isSelected ? 'border-primary-content/30 bg-primary-content/20' : 'border-base-content/30 bg-base-200'
                          }`}>
                          {isSelected ? <Check className="w-3.5 h-3.5" /> : <Users className="w-3 h-3 opacity-50" />}
                        </div>
                        <div className="flex flex-col truncate">
                          <span className="font-semibold truncate">{student.name_of_student}</span>
                          <span className={`text-[10px] truncate ${isSelected ? 'opacity-80' : 'opacity-60'}`}>
                            {student.completion_year}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-2 text-center text-xs opacity-50 py-6 border border-dashed border-base-content/20 rounded-lg">
                    {searchQuery ? 'No students found matching search' : `No ${activeTab} students found`}
                  </div>
                )}
              </div>
            </div>
            {/* ------------------------------------ */}

            {/* Manual Authors */}
            <div className="form-control w-full">
              <label className="label py-1">
                <span className="label-text text-sm flex items-center gap-1">External / Other Authors</span>
                <span className="label-text-alt text-xs">Separate by commas (e.g. Prof. X)</span>
              </label>
              <textarea
                name="authorsText"
                className="textarea textarea-bordered textarea-sm w-full h-16"
                placeholder="Authors not in the student database..."
                value={formData.authorsText}
                onChange={handleInputChange}
              />
            </div>

            {/* Standard Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control w-full">
                <label className="label py-1">
                  <span className="label-text text-sm flex items-center gap-1"><Layers className="w-4 h-4" /> Category</span>
                </label>
                <select
                  name="category"
                  className="select select-sm select-bordered w-full"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="International Journal Papers">International Journal Papers</option>
                  <option value="International Conference Papers">International Conference Papers</option>
                  <option value="Books">Books</option>
                </select>
              </div>
              <div className="form-control w-full">
                <label className="label py-1">
                  <span className="label-text text-sm flex items-center gap-1"><BookOpen className="w-4 h-4" /> Journal / Conference</span>
                </label>
                <input
                  type="text"
                  name="journalOrConference"
                  className="input input-sm input-bordered w-full"
                  value={formData.journalOrConference}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control w-full">
                <label className="label py-1"><span className="label-text text-sm">Volume</span></label>
                <input type="text" name="volume" className="input input-sm input-bordered w-full" value={formData.volume} onChange={handleInputChange} />
              </div>
              <div className="form-control w-full">
                <label className="label py-1"><span className="label-text text-sm">Pages</span></label>
                <input type="text" name="pages" className="input input-sm input-bordered w-full" value={formData.pages} onChange={handleInputChange} />
              </div>
            </div>

            <div className="form-control w-full">
              <label className="label py-1"><span className="label-text text-sm">Summary / Abstract</span></label>
              <textarea name="description" className="textarea textarea-bordered textarea-sm w-full h-20" value={formData.description} onChange={handleInputChange} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control w-full">
                <label className="label py-1"><span className="label-text text-sm flex items-center gap-1"><Link2 className="w-4 h-4" /> External Link</span></label>
                <input type="url" name="externalLink" className="input input-sm input-bordered w-full" value={formData.externalLink} onChange={handleInputChange} />
              </div>
              <div className="form-control w-full">
                <label className="label py-1"><span className="label-text text-sm flex items-center gap-1"><Calendar className="w-4 h-4" /> Publication Date</span></label>
                <input type="date" name="publishedAt" className="input input-sm input-bordered w-full" value={formData.publishedAt} onChange={handleInputChange} required />
              </div>
            </div>

            <div className="form-control w-full">
              <label className="label py-1"><span className="label-text text-sm flex items-center gap-1"><FileText className="w-4 h-4" /> PDF Document</span></label>
              <div className="flex gap-2">
                <input type="file" ref={fileInputRef} className="file-input file-input-sm file-input-bordered w-full" accept="application/pdf" onChange={handleFileUpload} disabled={isUploading} />
                {formData.pdfUrl && (
                  <a href={formData.pdfUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost border-base-content/20 text-primary">View</a>
                )}
              </div>
            </div>

            <div className="modal-action pt-2 border-t border-base-content/10">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting || isUploading}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting || isUploading}>
                {(isSubmitting || isUploading) && <span className="loading loading-spinner loading-sm" />}
                {editingPaper ? 'Save Changes' : 'Add Paper'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};