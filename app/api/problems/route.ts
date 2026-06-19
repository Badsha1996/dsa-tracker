import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

// Get all problems
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('dsa-tracker');
    const problems = await db.collection('problems').find({}).sort({ addedAt: -1 }).toArray();
    
    // Convert _id to string or map it to id
    const formattedProblems = problems.map(({ _id, ...rest }) => ({
      id: rest.id || _id.toString(),
      ...rest,
    }));

    return NextResponse.json({ problems: formattedProblems, lastUpdated: new Date().toISOString() });
  } catch (e) {
    console.error('Failed to fetch problems from MongoDB:', e);
    return NextResponse.json({ error: 'Failed to fetch problems' }, { status: 500 });
  }
}

// Add a new problem
export async function POST(request: Request) {
  try {
    const problem = await request.json();
    const client = await clientPromise;
    const db = client.db('dsa-tracker');
    
    // We can use the client-generated unique `id` as `_id`
    const doc: any = {
      _id: problem.id,
      ...problem,
    };
    
    await db.collection('problems').insertOne(doc);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Failed to create problem in MongoDB:', e);
    return NextResponse.json({ error: 'Failed to create problem' }, { status: 500 });
  }
}

// Update a problem
export async function PUT(request: Request) {
  try {
    const problem = await request.json();
    const client = await clientPromise;
    const db = client.db('dsa-tracker');
    
    const { id, _id, ...updateFields } = problem;
    // Update document matching the original id
    await db.collection('problems').updateOne(
      { _id: id as any },
      { $set: updateFields }
    );
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Failed to update problem in MongoDB:', e);
    return NextResponse.json({ error: 'Failed to update problem' }, { status: 500 });
  }
}

// Delete a problem
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing problem ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db('dsa-tracker');
    await db.collection('problems').deleteOne({ _id: id as any });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Failed to delete problem in MongoDB:', e);
    return NextResponse.json({ error: 'Failed to delete problem' }, { status: 500 });
  }
}
