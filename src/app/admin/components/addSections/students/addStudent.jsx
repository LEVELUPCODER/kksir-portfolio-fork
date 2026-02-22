
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, Plus, Trash2, FileText, X, Check, ZoomIn } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { uploadImage } from '@/utils/uploadImage';
import Cropper from 'react-easy-crop'; // Import Library
import { getCroppedImg } from '@/utils/cropImage'; // Import Helper

export const AddStudent = ({ isOpen, onClose, editingStudent, onStudentSaved }) => {
  const fileInputRef = useRef(null);
  const previousImageRef = useRef('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Cropper State ---
  const [tempImageSrc, setTempImageSrc] = useState(null); // The raw image selected
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isCropping, setIsCropping] = useState(false);
  // ---------------------

  const [imageFile, setImageFile] = useState(null); // The final cropped file to upload
  const [imagePreview, setImagePreview] = useState('');

  const [formData, setFormData] = useState({
    id: '',
    research_topic: '',
    name_of_student: '',
    completion_year: '',
    heading: '',
    student_type: 'masters',
    image_url: '',
    publications: []
  });

  useEffect(() => {
    if (editingStudent) {
      const existingImage = editingStudent.image_url || editingStudent.imageUrl || '';
      setFormData({
        id: editingStudent.id?.toString() || '',
        research_topic: editingStudent.research_topic || editingStudent.projectTitle || '',
        name_of_student: editingStudent.name_of_student || editingStudent.name || '',
        completion_year: editingStudent.completion_year || editingStudent.endDate?.split?.('T')?.[0] || '',
        heading: editingStudent.heading?.toString() || editingStudent.id?.toString() || '',
        student_type: (editingStudent.student_type || 'masters').toLowerCase(),
        image_url: existingImage,
        publications: Array.isArray(editingStudent.publications) ? editingStudent.publications : []
      });
      setImageFile(null);
      setImagePreview(existingImage);
      previousImageRef.current = existingImage;
    } else {
      setFormData({
        id: '',
        research_topic: '',
        name_of_student: '',
        completion_year: '',
        heading: '',
        student_type: 'masters',
        image_url: '',
        publications: []
      });
      setImageFile(null);
      setImagePreview('');
      previousImageRef.current = '';
    }
  }, [editingStudent]);

  // Clean up memory
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      if (tempImageSrc && tempImageSrc.startsWith('blob:')) {
        URL.revokeObjectURL(tempImageSrc);
      }
    };
  }, [imagePreview, tempImageSrc]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // --- CROPPER HANDLERS ---

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Instead of setting preview immediately, we open the cropper
    const url = URL.createObjectURL(file);
    setTempImageSrc(url);
    setIsCropping(true);
    setZoom(1);
    setCrop({ x: 0, y: 0 });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const performCrop = async () => {
    try {
      const croppedImageBlob = await getCroppedImg(tempImageSrc, croppedAreaPixels);

      // Convert Blob to File object (needed for some uploaders, though Blob usually works)
      const croppedFile = new File([croppedImageBlob], "cropped_image.jpg", { type: "image/jpeg" });

      setImageFile(croppedFile);
      setImagePreview(URL.createObjectURL(croppedFile));
      setFormData((prev) => ({ ...prev, image_url: '' })); // Clear old URL so new file takes precedence

      // Close cropper
      setIsCropping(false);
      setTempImageSrc(null);
    } catch (e) {
      console.error(e);
      toast.error("Failed to crop image");
    }
  };

  const cancelCrop = () => {
    setIsCropping(false);
    setTempImageSrc(null);
  };
  // ------------------------

  // --- PUBLICATION HANDLERS ---
  const handleAddPublication = () => {
    setFormData((prev) => ({
      ...prev,
      publications: [...prev.publications, { title: '', journal_or_conference: '', year: '', paper_link: '' }]
    }));
  };

  const handleRemovePublication = (index) => {
    setFormData((prev) => ({
      ...prev,
      publications: prev.publications.filter((_, i) => i !== index)
    }));
  };

  const handlePublicationChange = (index, field, value) => {
    const updatedPublications = [...formData.publications];
    updatedPublications[index][field] = value;
    setFormData((prev) => ({ ...prev, publications: updatedPublications }));
  };
  // ----------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();
    const requiredFields = ['name_of_student', 'research_topic', 'id', 'heading', 'student_type'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    if (missingFields.length > 0) {
      toast.error('Please complete all required fields.');
      return;
    }

    const stringHeading = String(formData.heading);
    if (typeof stringHeading !== 'string' || stringHeading.trim() === '') {
      toast.error('Heading must be a valid string.');
      return;
    }

    const validPublications = formData.publications.filter(pub => pub.title && pub.title.trim() !== '');

    setIsSubmitting(true);
    let finalImageUrl = formData.image_url;

    try {
      if (imageFile) {
        setIsUploading(true);
        try {
          const result = await uploadImage(imageFile, {
            bucketName: 'student-images',
            folderPath: 'students'
          });
          if (!result.success) throw new Error(result.error || 'Failed to upload image');
          finalImageUrl = result.url;
        } finally {
          setIsUploading(false);
        }
      }

      const endpoint = editingStudent ? `/api/students/${editingStudent._id}` : '/api/students';
      const method = editingStudent ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        heading: stringHeading,
        student_type: formData.student_type.toLowerCase(),
        image_url: finalImageUrl || undefined,
        publications: validPublications
      };

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error(editingStudent ? 'Update failed' : 'Create failed');

      await response.json();

      // Clean up old image if changed
      if (editingStudent && imageFile) {
        const previousImage = previousImageRef.current;
        if (previousImage && previousImage !== finalImageUrl) {
          try {
            await fetch('/api/cloudFlare/deleteImage', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ imageUrl: previousImage })
            });
          } catch (deleteError) {
            console.error('Failed to delete previous image:', deleteError);
          }
        }
      }

      onStudentSaved();
      onClose();
      toast.success(editingStudent ? 'Student updated!' : 'Student added!');
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Save failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">

      {/* --- CROPPER MODAL (Shows on top if active) --- */}
      {isCropping && tempImageSrc && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 p-4">
          <div className="relative w-full max-w-lg h-[400px] bg-gray-800 rounded-lg overflow-hidden border border-gray-600">
            <Cropper
              image={tempImageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1} // 1:1 Aspect Ratio (Change to 4/5 or 16/9 if needed)
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>

          {/* Controls */}
          <div className="w-full max-w-lg mt-4 bg-gray-900 p-4 rounded-lg flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <ZoomIn className="w-5 h-5 text-gray-400" />
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-labelledby="Zoom"
                onChange={(e) => setZoom(e.target.value)}
                className="range range-xs range-primary w-full"
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={cancelCrop}
                className="btn btn-sm btn-ghost text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={performCrop}
                className="btn btn-sm btn-primary text-white"
              >
                <Check className="w-4 h-4 mr-2" />
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ------------------------------------------- */}

      <div className="card bg-base-300 shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="card-body p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-bold">
                {editingStudent ? 'Edit Student' : 'Add New Student'}
              </h3>
              <button type="button" onClick={onClose} className="btn btn-sm btn-circle btn-ghost">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Upload Area */}
            <div className="form-control w-full">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                className="hidden"
                accept="image/jpeg,image/png"
                disabled={isUploading}
              />
              <div
                className="relative border-2 border-dashed border-accent/30 rounded-lg p-2 cursor-pointer hover:bg-base-200 transition-colors"
                style={{ height: '160px' }}
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="loading loading-spinner loading-sm" />
                  </div>
                ) : (imagePreview || formData.image_url) ? (
                  <div className="relative w-full h-full group">
                    <img
                      src={imagePreview || formData.image_url}
                      alt="student"
                      className="w-full h-full object-contain bg-black/10 rounded-lg" // Changed to object-contain to show full cropped image
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                      <p className="text-white text-xs font-semibold">Click to change</p>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera className="w-6 h-6 opacity-40" />
                    <p className="mt-1 text-xs text-base-content/60">Upload photo</p>
                  </div>
                )}
              </div>
            </div>

            {/* Student Details Inputs */}
            <div className="form-control w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="id"
                placeholder="Student ID"
                value={formData.id}
                onChange={handleInputChange}
                className="input input-sm input-bordered"
                required
              />
              <input
                type="text"
                name="heading"
                placeholder="Heading"
                value={formData.heading}
                onChange={handleInputChange}
                className="input input-sm input-bordered"
                required
              />
              <input
                type="text"
                name="name_of_student"
                placeholder="Name of Student"
                value={formData.name_of_student}
                onChange={handleInputChange}
                className="input input-sm input-bordered md:col-span-2"
                required
              />
            </div>

            <div className="form-control w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="research_topic"
                placeholder="Research Topic"
                value={formData.research_topic}
                onChange={handleInputChange}
                className="input input-sm input-bordered md:col-span-2"
                required
              />
              <input
                type="text"
                name="completion_year"
                placeholder="Completion Year"
                value={formData.completion_year}
                onChange={handleInputChange}
                className="input input-sm input-bordered"
                required
              />
              <select
                name="student_type"
                value={formData.student_type}
                onChange={handleInputChange}
                className="select select-sm select-bordered"
                required
              >
                <option value="masters">Masters Student</option>
                <option value="phd">PhD Student</option>
                <option value="bachelor">Bachelor Student</option>
              </select>
            </div>

            {/* Publications Section */}
            {/* <div className="divider text-sm font-semibold text-base-content/50">Publications</div>
            <div className="space-y-3">
              {formData.publications.map((pub, index) => (
                <div key={index} className="bg-base-200 rounded-lg p-3 relative group">
                  <button
                    type="button"
                    onClick={() => handleRemovePublication(index)}
                    className="btn btn-xs btn-circle btn-error absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove Paper"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <input
                        type="text"
                        placeholder="Paper Title"
                        value={pub.title}
                        onChange={(e) => handlePublicationChange(index, 'title', e.target.value)}
                        className="input input-xs input-bordered w-full font-medium"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Journal / Conference Name"
                        value={pub.journal_or_conference}
                        onChange={(e) => handlePublicationChange(index, 'journal_or_conference', e.target.value)}
                        className="input input-xs input-bordered"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={pub.year}
                        onChange={(e) => handlePublicationChange(index, 'year', e.target.value)}
                        className="input input-xs input-bordered"
                      />
                    </div>
                    <input
                      type="url"
                      placeholder="Link (https://...)"
                      value={pub.paper_link}
                      onChange={(e) => handlePublicationChange(index, 'paper_link', e.target.value)}
                      className="input input-xs input-bordered w-full"
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddPublication}
                className="btn btn-sm btn-outline btn-block border-dashed"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Research Paper
              </button>
            </div> */}

            {/* Actions */}
            <div className="card-actions justify-end mt-6 pt-4 border-t border-base-content/10">
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isUploading || isSubmitting}>
                {(isUploading || isSubmitting) && <span className="loading loading-spinner loading-sm" />}
                {editingStudent ? 'Save Changes' : 'Add Student'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};