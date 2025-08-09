"use client";

import { useEffect, useState } from "react";
import PhoneScreen from "@/components/PhoneScreen";
import { ContactsService } from "@/services/frontend/ContactsService";
import { Contact } from "@/interfaces/Contact";

export default function Home() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<string>("");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContacts() {
      try {
        const fetchedContacts = await ContactsService.getContacts();
        setContacts(fetchedContacts);

        if (fetchedContacts.length > 0 && !selectedContactId) {
          setSelectedContactId(fetchedContacts[0].id);
          setSelectedContact(fetchedContacts[0]);
        }
      } catch (error) {
        console.error("Failed to fetch contacts:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchContacts();
  }, []);

  useEffect(() => {
    if (selectedContactId) {
      const contact = contacts.find(c => c.id === selectedContactId);
      setSelectedContact(contact || null);
    }
  }, [selectedContactId, contacts]);

  const handleContactUpdate = (updatedContact: Contact) => {
    setContacts(prevContacts => 
      prevContacts.map(contact => 
        contact.id === updatedContact.id ? updatedContact : contact
      )
    );
    
    if (selectedContactId === updatedContact.id) {
      setSelectedContact(updatedContact);
    }
  };

  if (loading) {
    return (
      <div className="min-h-dvh w-full flex items-center justify-center">
        <div className="text-lg">Loading contacts...</div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full flex flex-col items-center gap-6 py-8">
      {/* Contact selector */}
      <div className="flex gap-2">
        {contacts.map((contact) => (
          <button
            key={contact.id}
            onClick={() => setSelectedContactId(contact.id)}
            className={`px-3 py-1 rounded-full border ${contact.id === selectedContactId
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-black border-gray-300"
              }`}
          >
            {contact.profile.name}
          </button>
        ))}
      </div>

      {selectedContact && (
        <PhoneScreen 
          contactId={selectedContactId} 
          onContactUpdate={handleContactUpdate}
        />
      )}
    </div>
  );
}
