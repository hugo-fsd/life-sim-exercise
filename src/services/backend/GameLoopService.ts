import { Message } from '@/interfaces/Message';
import { Contact } from '@/interfaces/Contact';
import { inMemoryDb } from '@/lib/inMemoryDb';
import AIService from './AIService';
import { ChatMessage } from '@/interfaces/AI';

export class GameLoopService {
    public static async advanceGameCycle(message: Message, contactName: string): Promise<void> {
        try {
            const allContacts = await inMemoryDb.getContacts();
            const talkedToContact = allContacts.find(contact => contact.profile.name === contactName);
            if (!talkedToContact) {
                console.error(`Contact ${contactName} not found`);
                return;
            }
            await this.updateTalkedToContact(talkedToContact, message);
            await this.updateOtherContacts(allContacts, talkedToContact.id);
            await this.checkForIncomingMessages(allContacts, talkedToContact.id);
        } catch (error) {
            console.error('Error advancing game cycle:', error);
        }
    }

    private static async updateTalkedToContact(contact: Contact, message: Message): Promise<void> {
        const updates: Partial<Contact> = {};
        updates.profile = {
            ...contact.profile,
            happiness: Math.min(1.0, contact.profile.happiness + 0.05),
            boredomLevel: Math.max(0.0, contact.profile.boredomLevel - 0.1)
        };
        if (this.isPositiveMessage(message.text)) {
            updates.profile.friendshipLevel = Math.min(1.0, contact.profile.friendshipLevel + 0.02);
        }
        await inMemoryDb.updateContact(contact.id, updates);
    }

    private static async updateOtherContacts(allContacts: Contact[], talkedToContactId: string): Promise<void> {
        for (const contact of allContacts) {
            if (contact.id === talkedToContactId) continue;
            const updates: Partial<Contact> = {};
            updates.profile = {
                ...contact.profile,
                boredomLevel: Math.min(1.0, contact.profile.boredomLevel + 0.15),
                happiness: Math.max(0.0, contact.profile.happiness - 0.02)
            };
            if (contact.profile.extrovertLevel > 0.7) {
                updates.profile.boredomLevel = Math.min(1.0, contact.profile.boredomLevel + 0.05);
            }
            await inMemoryDb.updateContact(contact.id, updates);
        }
    }

    private static async checkForIncomingMessages(allContacts: Contact[], talkedToContactId: string): Promise<void> {
        for (const listContact of allContacts) {
            if (listContact.id === talkedToContactId) continue;
            const shouldText = this.shouldTextPlayer(listContact);
            if (!shouldText) continue;

            try {
                const fresh = await inMemoryDb.getContact(listContact.id);
                const currentHistory = fresh?.chatHistory ?? [];

                const history: ChatMessage[] = currentHistory.map((m): ChatMessage => ({
                    role: m.from === 'user' ? 'user' : 'assistant',
                    content: m.text,
                }));

                const incomingMessage = await AIService.generateNpcInitiativeMessage(
                    listContact.profile.name,
                    listContact.profile,
                    { history }
                );

                const updatedChatHistory = [...currentHistory, incomingMessage];

                await inMemoryDb.updateContact(listContact.id, {
                    chatHistory: updatedChatHistory,
                    lastMessageTime: incomingMessage.date
                });
            } catch (e) {
                console.error('Failed to append NPC-initiated message:', e);
            }
        }
    }

    public static shouldTextPlayer(contact: Contact): boolean {
        // Lower base and weights
        let probability = 0.05; // 2% base
        probability += contact.profile.happiness * 0.05;
        probability += contact.profile.extrovertLevel * 0.10;
        probability += contact.profile.friendshipLevel * 0.08;
        probability += contact.profile.boredomLevel * 0.07;
        probability += (1 - contact.profile.rudenessLevel) * 0.05;

        const last = new Date(contact.lastMessageTime).getTime();
        const now = Date.now();
        const secondsSince = Math.max(0, (now - last) / 1000);

        let cooldownMultiplier = 1.0;
        if (secondsSince < 10) cooldownMultiplier = 0.1;                  // within 10 seconds
        else if (secondsSince < 60) cooldownMultiplier = 0.3;             // within 1 minute
        else if (secondsSince < 300) cooldownMultiplier = 0.6;            // within 5 minutes
        else if (secondsSince < 1800) cooldownMultiplier = 0.9;           // within 30 minutes
        else if (secondsSince < 7200) cooldownMultiplier = 1.2;           // within 2 hours
        else if (secondsSince < 86400) cooldownMultiplier = 1.5;          // within 1 day
        else if (secondsSince < 604800) cooldownMultiplier = 1.8;         // within 1 week
        else if (secondsSince < 2592000) cooldownMultiplier = 2.1;        // within 1 month
        else if (secondsSince < 31536000) cooldownMultiplier = 2.4;       // within 1 year

        
        probability *= cooldownMultiplier;

        probability = Math.min(0.80, probability);

        const randomValue = Math.random();
        console.log(`${contact.profile.name} texting probability: ${(probability * 100).toFixed(1)}% (random: ${(randomValue * 100).toFixed(1)}%)`);
        if (randomValue <= probability) {
            console.log(`${contact.profile.name} will text player`);
        }
        return randomValue <= probability;
    }

    private static isPositiveMessage(messageText: string): boolean {
        const positiveWords = ['thanks', 'thank you', 'great', 'good', 'awesome', 'nice', 'love', 'like', 'happy', 'excited', 'wonderful', 'amazing', 'fantastic'];
        const lowerMessage = messageText.toLowerCase();
        return positiveWords.some(word => lowerMessage.includes(word));
    }
}