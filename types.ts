export enum GenerationStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING', // Analyzing image and writing story
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}

export interface StoryData {
  text: string;
  imageUrl: string; // The base64 data URL of the uploaded image
}

export enum VoiceName {
  Kore = 'Kore',
  Puck = 'Puck',
  Charon = 'Charon',
  Fenrir = 'Fenrir',
  Zephyr = 'Zephyr',
}
