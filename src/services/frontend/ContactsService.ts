import { Contact } from '../../interfaces/Contact';

export class ContactsService {
  static async getContacts(): Promise<Contact[]> {
    const response = await fetch('/api/contacts');
    if (!response.ok) {
      throw new Error('Failed to fetch contacts');
    }
    return response.json();
  }

  static async getContact(id: string): Promise<Contact> {
    const response = await fetch(`/api/contacts/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch contact');
    }
    return response.json();
  }
}
