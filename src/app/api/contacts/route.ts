import { NextResponse } from 'next/server';
import { contactRepository } from '../../repositories/ContactRepository';

export async function GET() {
  try {
    const contacts = await contactRepository.getContacts();
    return NextResponse.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}
