import { NextResponse } from 'next/server';
import connectDB from '@/utils/db';
import { Student } from '@/models/models';

export async function PUT(request) {
    try {
        await connectDB();
        const { items } = await request.json(); // Expects array: [{ _id: '123', order: 0 }, { _id: '456', order: 1 }]

        if (!Array.isArray(items)) {
            return NextResponse.json({ error: 'Invalid data format' }, { status: 400 });
        }

        // Prepare bulk operations
        const operations = items.map((item) => ({
            updateOne: {
                filter: { _id: item._id },
                update: { $set: { order: item.order } },
            },
        }));

        if (operations.length > 0) {
            await Student.bulkWrite(operations);
        }

        return NextResponse.json({ success: true, message: 'Order updated successfully' });
    } catch (error) {
        console.error('Reorder error:', error);
        return NextResponse.json({ error: 'Failed to reorder students' }, { status: 500 });
    }
}