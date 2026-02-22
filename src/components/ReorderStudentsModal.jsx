'use client';

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, X, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const ReorderStudentsModal = ({ isOpen, onClose, students, onOrderSaved }) => {
    const [items, setItems] = useState([]);
    const [isSaving, setIsSaving] = useState(false);

    // Sync state when modal opens or students prop changes
    useEffect(() => {
        if (isOpen && students) {
            // Ensure we have an array
            setItems(Array.isArray(students) ? students : []);
        }
    }, [isOpen, students]);

    // Handle Drag End logic
    const onDragEnd = (result) => {
        if (!result.destination) return;

        const newItems = Array.from(items);
        const [reorderedItem] = newItems.splice(result.source.index, 1);
        newItems.splice(result.destination.index, 0, reorderedItem);

        setItems(newItems);
    };

    // Save New Order to Database
    const handleSave = async () => {
        setIsSaving(true);
        try {
            // FIXED LINE: Map directly from the 'items' state
            const payload = items.map((item, index) => ({
                _id: item._id || item.id,
                order: index // 0, 1, 2, 3...
            }));

            const response = await fetch('/api/students/reorder', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: payload })
            });

            if (!response.ok) throw new Error('Failed to save order');

            toast.success('Order updated successfully!');
            if (onOrderSaved) onOrderSaved(); // Refresh parent list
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
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg h-[80vh] flex flex-col overflow-hidden">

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

                {/* Draggable List Area */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
                    <DragDropContext onDragEnd={onDragEnd}>
                        <Droppable droppableId="students-list">
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="space-y-2"
                                >
                                    {items.map((student, index) => (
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
                                                    style={{
                                                        ...provided.draggableProps.style,
                                                    }}
                                                >
                                                    <div
                                                        {...provided.dragHandleProps}
                                                        className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 p-1"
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
                                                            <span className="font-medium text-gray-800 truncate">{student.name_of_student}</span>
                                                            <span className="text-xs text-gray-500 uppercase font-semibold">{student.student_type}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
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