import { Message } from "./Message";
import { NpcProfile } from "./NpcProfile";

export interface Contact {
    id: string;
    userId: string;
    profile: NpcProfile;
    chatHistory: Message[];
    lastMessageTime: string;
}