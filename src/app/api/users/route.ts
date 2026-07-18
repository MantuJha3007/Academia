import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import { hash } from 'bcrypt';
import { sendWelcomeEmail } from '@/lib/email';
import { auth } from '@/auth';

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    const filter: Record<string, string | { $ne: string }> = { role: { $ne: 'OWNER' } };
    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter)
      .select('id name email role createdAt')
      .sort({ createdAt: -1 });

    // Format for client (map _id to id if necessary, though Mongoose usually adds virtual id)
    const formattedUsers = users.map(u => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));

    return NextResponse.json(formattedUsers);
  } catch (error) {
    console.error('Failed to fetch users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await dbConnect();

    const body = await request.json();
    const { name, email, role } = body;

    if (!name || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    // Generate a default password (e.g., lowercase role + random 4 digits)
    const defaultPassword = `${role.toLowerCase()}${Math.floor(1000 + Math.random() * 9000)}`;
    const hashedPassword = await hash(defaultPassword, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    // Attempt to send email (don't fail request if email fails)
    await sendWelcomeEmail(email, name, defaultPassword, role);

    return NextResponse.json({
      message: 'User created successfully',
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        defaultPassword // Returning this just in case SMTP isn't set up so owner can see it
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Failed to create user:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
