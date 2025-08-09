import { Message } from "@/interfaces/Message";
import { ChatMessage } from "@/interfaces/AI";
import { Contact } from "@/interfaces/Contact";
import axios from "axios";

class MessageService {
    public static async sendMessage(message: Message, contactId: string): Promise<Contact> {
        const { data } = await axios.post(
            "/api/messages",
            { message, contactId },
            { headers: { "Content-Type": "application/json" } }
        );
        return data as Contact;
    }

    public static async getConversationHistory(conversationId?: string): Promise<ChatMessage[]> {
        const id = conversationId || 'default';
        const { data } = await axios.get(`/api/messages?conversationId=${id}`);
        return data.history || [];
    }
}

export default MessageService;