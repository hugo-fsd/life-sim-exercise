import { Message } from "@/interfaces/Message";
import { ChatMessage } from "@/interfaces/AI";
import AIService from "@/services/backend/AIService";
import { NextResponse } from "next/server";
import { inMemoryDb } from "@/lib/inMemoryDb";
import { GameLoopService } from "@/services/backend/GameLoopService";

const conversationHistory: Map<string, ChatMessage[]> = new Map();

export async function POST(request: Request) {
  try {
    const { message, contactId }: { message: Message; contactId: string } = await request.json();
    const trimmed = (message.text ?? "").trim();

    if (!trimmed) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const contact = await inMemoryDb.getContact(contactId);
    if (!contact) {
      return NextResponse.json(
        { error: "Contact not found" },
        { status: 404 }
      );
    }

    const updatedChatHistory = [...contact.chatHistory, message];

    await inMemoryDb.updateContact(contactId, {
      chatHistory: updatedChatHistory,
      lastMessageTime: new Date().toISOString()
    });

    const history = conversationHistory.get(contactId) || [];

    const userMessage: ChatMessage = {
      role: 'user',
      content: message.text
    };

    const npcResponse = await AIService.generateNpcResponse(message, contact.profile, {
      history: [...history, userMessage]
    });

    const finalChatHistory = [...updatedChatHistory, npcResponse];
    await inMemoryDb.updateContact(contactId, {
      chatHistory: finalChatHistory,
      lastMessageTime: new Date().toISOString()
    });

    const assistantMessage: ChatMessage = {
      role: 'assistant',
      content: npcResponse.text
    };

    conversationHistory.set(contactId, [...history, userMessage, assistantMessage]);

    await GameLoopService.advanceGameCycle(message, contact.profile.name);

    const updatedContact = await inMemoryDb.getContact(contactId);
    return NextResponse.json(updatedContact, { status: 201 });
  } catch (error) {
    console.error('Error processing message:', error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId') || 'default';

    const history = conversationHistory.get(conversationId) || [];

    return NextResponse.json({ history }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to retrieve conversation history" },
      { status: 500 }
    );
  }
}


