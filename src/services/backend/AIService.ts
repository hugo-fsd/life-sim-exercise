import type { ChatMessage } from '@/interfaces/AI';
import type { Message } from '@/interfaces/Message';
import { NpcProfile } from '@/interfaces/NpcProfile';
import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set. Please define it in your environment.');
}
const openai = new OpenAI({ apiKey });

class AIService {
    public static async generateNpcResponse(
        latestUserMessage: Message,
        npcProfile: NpcProfile,
        options?: {
            history?: ChatMessage[];
            model?: string;
        },
    ): Promise<Message> {
        const systemPrompt = `
            You are an NPC in a life simulation. 
            You represent a proper human person and you should not break this illusion ever!
            In order to best achieve this, you should follow the personality of the NPC you are representing.

            Here is the info about the person you're representing:
            ${JSON.stringify(npcProfile, null, 2)}
            
            When awnsering to the user you should do your best to represent the character your portraing in order to best fulfil you task.
            The following values range from 0 to 1 with 0 being the minimum and 1 being the max:
            - friendShipLevel
            - happiness
            - extrovertLevel
            - agressionLevel
            - rudenessLevel
            - drynessLevel
            - boredomLevel
            
            If the character your portraing is rude, you should be rude as well, if he is dry you should give really dry responses, etc.
            
            Don't feel the need to always awnser back with a question, maybe a person whos not your friend or not extroverted will not talk back much`;

        const model = options?.model ?? 'gpt-4o-mini';

        const history = options?.history ?? [];

        const messages: ChatMessage[] = [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: latestUserMessage.text },
        ];

        const completion = await openai.chat.completions.create({
            model,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            temperature: 0.7,
        });

        const assistantText = completion.choices?.[0]?.message?.content?.trim() ?? '';

        const reply: Message = {
            to: latestUserMessage.from,
            from: latestUserMessage.to,
            date: new Date().toISOString(),
            text: assistantText,
        };

        return reply;
    }

    public static async generateNpcInitiativeMessage(
        npcName: string,
        npcProfile: NpcProfile,
        options?: {
            history?: ChatMessage[];
            model?: string;
        },
    ): Promise<Message> {
        const systemPrompt = `
            You are an NPC in a life simulation reaching out to the player on your own initiative.
            You represent a proper human person and you should not break this illusion ever!
            In order to best achieve this, you should follow the personality of the NPC you are representing.

            Here is the info about the person you're representing:
            ${JSON.stringify(npcProfile, null, 2)}
            
            You are initiating this conversation with the player. This means YOU are starting the conversation, not responding to them.
            Your message should reflect why you're reaching out based on your current emotional state and personality:
            
            The following values range from 0 to 1 with 0 being the minimum and 1 being the max:
            - friendShipLevel: How close you are to the player
            - happiness: Your current mood
            - extrovertLevel: How outgoing you are
            - agressionLevel: How aggressive you tend to be
            - rudenessLevel: How rude you can be
            - drynessLevel: How dry/brief your messages are
            - boredomLevel: How bored you currently are
            
            Consider these factors when deciding what to say:
            - If you're bored, you might reach out because you want something to do
            - If you're happy and extroverted, you might want to share something exciting
            - If you have high friendship level, you might check in on the player
            - If you're rude or have low friendship, your message might be more demanding or blunt
            - If you're dry, keep your message brief and to the point
            
            Generate a message that feels natural for someone with your personality to send as the conversation starter.
            Don't mention that this is a game or that you're an NPC - stay in character as a real person.`;

        const model = options?.model ?? 'gpt-4o-mini';
        const history = options?.history ?? [];

        const messages: ChatMessage[] = [
            { role: 'system', content: systemPrompt },
            ...history,
        ];

        const completion = await openai.chat.completions.create({
            model,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            temperature: 0.8,
        });

        const assistantText = completion.choices?.[0]?.message?.content?.trim() ?? '';

        const initiativeMessage: Message = {
            to: 'user',
            from: npcName,
            date: new Date().toISOString(),
            text: assistantText,
        };

        return initiativeMessage;
    }
}

export default AIService;