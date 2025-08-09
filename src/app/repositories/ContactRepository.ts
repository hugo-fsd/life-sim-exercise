import { Contact } from "../../interfaces/Contact";
import { inMemoryDb } from "../../lib/inMemoryDb";

export class ContactRepository {
    public async getContact(id: string): Promise<Contact | null> {
        return await inMemoryDb.getContact(id);
    }

    public async getContacts(): Promise<Contact[]> {
        return await inMemoryDb.getContacts();
    }
}

export const contactRepository = new ContactRepository();