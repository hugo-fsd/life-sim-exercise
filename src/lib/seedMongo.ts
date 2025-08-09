import clientPromise from './mongodb';

export async function seedMongoDatabase() {
  try {
    const client = await clientPromise;
    const db = client.db("life-sim");
    
    // Check if data already exists
    const existingContacts = await db.collection("contacts").countDocuments();
    
    if (existingContacts > 0) {
      console.log('MongoDB already seeded, skipping...');
      return;
    }

    // Sample contacts data
    const contacts = [
      {
        userId: 'user-1',
        profile: {
          id: 'profile-1',
          name: 'Alex Chen',
          avatar: '/avatars/alex.jpg',
          description: 'A friendly neighbor who loves gardening',
          currentLocation: 'Home',
          gender: 'Non-binary',
          age: 28,
          personality: 'Friendly and outgoing',
          interests: ['gardening', 'cooking', 'sustainability'],
          hobbies: ['photography', 'hiking', 'reading'],
          skills: ['gardening', 'cooking', 'photography'],
          background: 'Moved here 2 years ago from the city',
          relationshipWithPlayer: 'Neighbor',
          friendshipLevel: 7,
          mood: 'Happy',
          happiness: 8,
          extrovertLevel: 6,
          aggressionLevel: 2,
          rudenessLevel: 1,
          drynessLevel: 3,
          boredomLevel: 2
        },
        chatHistory: [
          {
            to: 'user-1',
            from: 'profile-1',
            date: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
            text: 'Hey! How are you doing today?'
          },
          {
            to: 'profile-1',
            from: 'user-1',
            date: new Date(Date.now() - 240000).toISOString(), // 4 minutes ago
            text: 'I\'m doing great! Just finished some work. How about you?'
          },
          {
            to: 'user-1',
            from: 'profile-1',
            date: new Date(Date.now() - 180000).toISOString(), // 3 minutes ago
            text: 'Pretty good! I was just working in the garden. The tomatoes are coming along nicely!'
          }
        ],
        lastMessageTime: new Date().toISOString()
      },
      {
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
          friendshipLevel: 5,
          mood: 'Focused',
          happiness: 7,
          extrovertLevel: 4,
          aggressionLevel: 3,
          rudenessLevel: 2,
          drynessLevel: 5,
          boredomLevel: 4
        },
        chatHistory: [
          {
            to: 'user-1',
            from: 'profile-2',
            date: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
            text: 'Hi! Do you have the quarterly report ready?'
          }
        ],
        lastMessageTime: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
      }
    ];

    // Insert contacts
    const result = await db.collection("contacts").insertMany(contacts);
    
    console.log(`MongoDB seeded successfully! Inserted ${result.insertedCount} contacts.`);
  } catch (error) {
    console.error('Error seeding MongoDB:', error);
    throw error;
  }
}
