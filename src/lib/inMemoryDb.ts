import { Contact } from '../interfaces/Contact';

class InMemoryDatabase {
  private contacts: Contact[] = [
    {
      id: 'contact-1',
      userId: 'user-1',
      profile: {
        id: 'profile-1',
        name: 'Alex Chen',
        avatar: '/avatars/alex.jpg',
        description: 'A moody neighbor who hates everyone',
        currentLocation: 'Home',
        gender: 'Non-binary',
        age: 28,
        personality: 'Angry and sad',
        interests: ['gardening', 'cooking', 'sustainability'],
        hobbies: ['photography', 'hiking', 'reading'],
        skills: ['gardening', 'cooking', 'photography'],
        background: 'Moved here 2 years ago from the city',
        relationshipWithPlayer: 'Neighbor',
        friendshipLevel: 0.1,
        mood: 'Sad',
        happiness: 0.1,
        extrovertLevel: 0.1,
        aggressionLevel: 0.9,
        rudenessLevel: 0.9,
        drynessLevel: 0.3,
        boredomLevel: 0.6
      },
      chatHistory: [
      ],
      lastMessageTime: new Date().toISOString()
    },
    {
      id: 'contact-2',
      userId: 'user-1',
      profile: {
        id: 'profile-2',
        name: 'Sarah Johnson',
        avatar: '/avatars/sarah.jpg',
        description: 'A busy professional who works from home',
        currentLocation: 'Office',
        gender: 'Female',
        age: 32,
        personality: 'Focused and ambitious',
        interests: ['technology', 'fitness', 'travel'],
        hobbies: ['yoga', 'running', 'wine tasting'],
        skills: ['project management', 'coding', 'public speaking'],
        background: 'Software engineer with 8 years experience',
        relationshipWithPlayer: 'Colleague',
        friendshipLevel: 0.5,
        mood: 'Focused',
        happiness: 0.7,
        extrovertLevel: 0.4,
        aggressionLevel: 0.3,
        rudenessLevel: 0.2,
        drynessLevel: 0.5,
        boredomLevel: 0.4
      },
      chatHistory: [
      ],
      lastMessageTime: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'contact-3',
      userId: 'user-1',
      profile: {
        id: 'profile-3',
        name: 'Mike Rodriguez',
        avatar: '/avatars/mike.jpg',
        description: 'A local barista who knows everyone in town',
        currentLocation: 'Coffee Shop',
        gender: 'Male',
        age: 25,
        personality: 'Extroverted and chatty',
        interests: ['coffee', 'music', 'local events'],
        hobbies: ['playing guitar', 'attending concerts', 'exploring cafes'],
        skills: ['coffee brewing', 'customer service', 'music'],
        background: 'Born and raised in New York city, never misses the opportunity to mention this',
        relationshipWithPlayer: 'Best friend',
        friendshipLevel: 0.6,
        mood: 'Energetic',
        happiness: 0.9,
        extrovertLevel: 0.8,
        aggressionLevel: 0.1,
        rudenessLevel: 0.1,
        drynessLevel: 0.2,
        boredomLevel: 0.1
      },
      chatHistory: [
      ],
      lastMessageTime: new Date(Date.now() - 6800000).toISOString()
    }
  ];

  async getContacts(): Promise<Contact[]> {
    return this.contacts.sort((a, b) =>
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );
  }

  async getContact(id: string): Promise<Contact | null> {
    return this.contacts.find(contact => contact.id === id) || null;
  }

  async createContact(contact: Omit<Contact, 'id'>): Promise<Contact> {
    const newContact: Contact = {
      ...contact,
      id: this.generateId()
    };
    this.contacts.push(newContact);
    return newContact;
  }

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact | null> {
    const index = this.contacts.findIndex(contact => contact.id === id);
    if (index === -1) return null;

    this.contacts[index] = { ...this.contacts[index], ...updates };
    
    return this.contacts[index];
  }

  async deleteContact(id: string): Promise<boolean> {
    const index = this.contacts.findIndex(contact => contact.id === id);
    if (index === -1) return false;

    this.contacts.splice(index, 1);
    return true;
  }

  async count(): Promise<number> {
    return this.contacts.length;
  }

  async clear(): Promise<void> {
    this.contacts = [];
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

declare global { var __IN_MEMORY_DB__: InMemoryDatabase | undefined }

const dbInstance = globalThis.__IN_MEMORY_DB__ ?? new InMemoryDatabase();
if (!globalThis.__IN_MEMORY_DB__) {
  globalThis.__IN_MEMORY_DB__ = dbInstance;
}

export const inMemoryDb = dbInstance;
