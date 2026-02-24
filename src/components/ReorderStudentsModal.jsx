
'use client';

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, X, Save, GraduationCap, Users, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const ReorderStudentsModal = ({ isOpen, onClose, students, onOrderSaved }) => {
    // We maintain 3 separate lists for easier management
    const [phdList, setPhdList] = useState([]);
    const [mastersList, setMastersList] = useState([]);
    const [bachelorList, setBachelorList] = useState([]);

    const [activeTab, setActiveTab] = useState('phd'); // 'phd' | 'masters' | 'bachelor'
    const [isSaving, setIsSaving] = useState(false);

    // Initialize lists when modal opens
    useEffect(() => {
        if (isOpen && students && Array.isArray(students)) {
            // Sort by current order first to ensure they appear correctly initially
            const sortedStudents = [...students].sort((a, b) => (a.order || 0) - (b.order || 0));

            setPhdList(sortedStudents.filter(s => s.student_type === 'phd'));
            setMastersList(sortedStudents.filter(s => s.student_type === 'masters'));
            setBachelorList(sortedStudents.filter(s => s.student_type === 'bachelor'));
        }
    }, [isOpen, students]);

    // Helper to get the current list based on tab
    const getCurrentList = () => {
        if (activeTab === 'phd') return phdList;
        if (activeTab === 'masters') return mastersList;
        return bachelorList;
    };

    // Helper to set the current list
    const setCurrentList = (newList) => {
        if (activeTab === 'phd') setPhdList(newList);
        else if (activeTab === 'masters') setMastersList(newList);
        else setBachelorList(newList);
    };

    // Handle Drag End
    const onDragEnd = (result) => {
        if (!result.destination) return;

        const currentList = getCurrentList();
        const newItems = Array.from(currentList);
        const [reorderedItem] = newItems.splice(result.source.index, 1);
        newItems.splice(result.destination.index, 0, reorderedItem);

        setCurrentList(newItems);
    };

    // Save Logic
    const handleSave = async () => {
        setIsSaving(true);
        try {
            // We concatenate the lists in the order we want them to appear globally in the DB
            // Usually: PhD first, then Masters, then Bachelors
            // This ensures that Order #0 starts at PhD and increments through the others
            const combinedList = [...phdList, ...mastersList, ...bachelorList];

            const payload = combinedList.map((item, index) => ({
                _id: item._id || item.id,
                order: index // Global index 0 to N
            }));

            const response = await fetch('/api/students/reorder', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: payload })
            });

            if (!response.ok) throw new Error('Failed to save order');

            toast.success('Order updated successfully!');
            if (onOrderSaved) onOrderSaved();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Failed to save order');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[85vh] flex flex-col overflow-hidden">

                {/* Header */}
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-lg text-gray-800">Reorder Students</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* TABS */}
                <div className="flex border-b bg-white px-4 pt-2 gap-4">
                    <button
                        onClick={() => setActiveTab('phd')}
                        className={`pb-2 px-2 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'phd'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <GraduationCap className="w-4 h-4" />
                        PhD Students ({phdList.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('masters')}
                        className={`pb-2 px-2 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'masters'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        Masters ({mastersList.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('bachelor')}
                        className={`pb-2 px-2 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'bachelor'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Users className="w-4 h-4" />
                        Bachelors ({bachelorList.length})
                    </button>
                </div>

                {/* Draggable List Area */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                    <DragDropContext onDragEnd={onDragEnd}>
                        <Droppable droppableId={`list-${activeTab}`}>
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="space-y-2"
                                >
                                    {getCurrentList().length === 0 ? (
                                        <div className="text-center py-10 text-gray-400">
                                            No students found in this category.
                                        </div>
                                    ) : (
                                        getCurrentList().map((student, index) => (
                                            <Draggable
                                                key={student._id || student.id}
                                                draggableId={student._id || student.id}
                                                index={index}
                                            >
                                                {(provided, snapshot) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        className={`bg-white p-3 rounded-lg border shadow-sm flex items-center gap-3 select-none ${snapshot.isDragging ? 'shadow-lg ring-2 ring-blue-500 z-50' : 'hover:border-blue-300'
                                                            }`}
                                                        style={{ ...provided.draggableProps.style }}
                                                    >
                                                        <div
                                                            {...provided.dragHandleProps}
                                                            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 p-2"
                                                        >
                                                            <GripVertical className="w-5 h-5" />
                                                        </div>

                                                        <div className="flex items-center gap-3 flex-1 overflow-hidden">
                                                            {student.image_url ? (
                                                                <img src={student.image_url} alt="" className="w-10 h-10 rounded-full object-cover border" />
                                                            ) : (
                                                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                                                                    {student.name_of_student?.charAt(0)}
                                                                </div>
                                                            )}
                                                            <div className="flex flex-col truncate">
                                                                <span className="font-medium text-gray-800 truncate">
                                                                    {student.name_of_student}
                                                                </span>
                                                                <span className="text-xs text-gray-500">
                                                                    {student.completion_year}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>
                </div>

                {/* Footer */}
                <div className="p-4 border-t bg-white flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium disabled:opacity-50 transition-colors"
                    >
                        {isSaving ? <span className="loading loading-spinner loading-xs" /> : <Save className="w-4 h-4" />}
                        Save New Order
                    </button>
                </div>

            </div>
        </div>
    );
};