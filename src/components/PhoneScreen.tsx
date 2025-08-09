"use client";

import { useEffect, useRef, useState } from "react";
import MessageService from "@/services/frontend/MessagesService";
import { Message } from "@/interfaces/Message";
import { Contact } from "@/interfaces/Contact";
import { ContactsService } from "@/services/frontend/ContactsService";

export default function PhoneScreen({
    contactId,
    onContactUpdate,
}: {
    contactId: string;
    onContactUpdate?: (updatedContact: Contact) => void;
}) {
    const [inputText, setInputText] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [contact, setContact] = useState<Contact | null>(null);
    const [isSending, setIsSending] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let isMounted = true;
        async function fetchContact() {
            if (!contactId) {
                setContact(null);
                setMessages([]);
                return;
            }
            const latest = await ContactsService.getContact(contactId);
            if (isMounted) {
                setContact(latest);
                setMessages(latest.chatHistory ?? []);
            }
        }
        fetchContact();
        return () => { isMounted = false; };
    }, [contactId]);

    async function handleSend() {
        const trimmed = inputText.trim();
        if (!trimmed || !contact || isSending) return;

        setIsSending(true);

        const message: Message = {
            to: contact.profile.name,
            from: "user",
            date: new Date().toISOString(),
            text: trimmed,
        };

        setInputText("");
        setMessages(prev => [...prev, message]);

        try {
            const updatedContact = await MessageService.sendMessage(message, contact.id);
            setContact(updatedContact);
            setMessages(updatedContact.chatHistory ?? []);
            if (onContactUpdate) onContactUpdate(updatedContact);
        } catch (error) {
            console.error("Failed to send message", error);
        } finally {
            setIsSending(false);
        }
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Enter" && !isSending) {
            event.preventDefault();
            void handleSend();
        }
    }

    useEffect(() => {
        const el = scrollContainerRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [messages]);

    return (
        <div className="mx-auto w-[375px] h-[812px] bg-black rounded-[40px] p-2 shadow-2xl">
            <div className="w-full h-full bg-white rounded-[32px] overflow-hidden flex flex-col text-gray-900">
                <div className="flex justify-between items-center px-6 pt-3 pb-1">
                    <div className="text-sm font-semibold text-gray-900">9:41</div>
                    <div className="flex items-center space-x-1">
                        <div className="w-4 h-2 border border-black rounded-sm">
                            <div className="w-3 h-1 bg-black rounded-sm m-0.5"></div>
                        </div>
                        <div className="w-1 h-2 bg-black rounded-full"></div>
                    </div>
                </div>
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <button className="text-blue-500 text-lg">‹</button>
                            <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                            <div>
                                <div className="font-semibold text-[15px] text-gray-900">{contact?.profile.name}</div>
                                <div className="text-xs text-gray-600">iMessage</div>
                            </div>
                        </div>
                        <button className="text-blue-500 text-lg">⋯</button>
                    </div>
                </div>
                <div ref={scrollContainerRef} className="flex-1 bg-white px-4 py-2 overflow-y-auto space-y-2">
                    {messages.map((message, index) => {
                        const isUserMessage = message.from === "user";
                        return (
                            <div key={index} className={`w-full flex ${isUserMessage ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-[16px] leading-6 shadow ${
                                    isUserMessage 
                                        ? 'bg-blue-500 text-white rounded-tr-sm' 
                                        : 'bg-gray-200 text-gray-900 rounded-tl-sm'
                                }`}>
                                    {message.text}
                                </div>
                            </div>
                        );
                    })}
                    {isSending && (
                        <div className="w-full flex justify-start">
                            <div className="max-w-[75%] rounded-2xl px-3 py-2 text-[16px] leading-6 shadow bg-gray-200 text-gray-900 rounded-tl-sm">
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="bg-gray-50 border-t border-gray-200 p-3">
                    <div className="flex items-end space-x-3">
                        <div className="flex-1 bg-white rounded-full border border-gray-300 px-4 py-2 flex items-center space-x-2">
                            <input
                                type="text"
                                placeholder={isSending ? "Sending..." : "iMessage"}
                                className="flex-1 outline-none text-[15px] text-gray-900 placeholder:text-gray-500"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={isSending}
                                aria-label="iMessage input"
                            />
                        </div>
                    </div>
                </div>
                <div className="flex justify-center py-2">
                    <div className="w-32 h-1 bg-black rounded-full opacity-30"></div>
                </div>
            </div>
        </div>
    );
}