export interface NpcProfile {
    id: string;
    name: string;
    avatar: string;
    description: string;
    currentLocation: string;
    gender: string;
    age: number;
    personality: string;
    interests: string[];
    hobbies: string[];
    skills: string[];
    background: string;
    relationshipWithPlayer: string;
    friendshipLevel: number;
    mood: string;
    happiness: number;
    extrovertLevel: number;
    aggressionLevel: number;
    rudenessLevel: number;
    drynessLevel: number;
    boredomLevel: number;
}
