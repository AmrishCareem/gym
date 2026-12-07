import type { WorkoutCategory } from '../types/gym';

export interface CategoryPrescriptionGuide {
  category: WorkoutCategory;
  title: string;
  subtitle: string;
  tamilSummary?: string;
  warmUp: string;
  volumePerExercise: string;
  repQuality: string;
  weeklyFrequency: string;
  selectionRule: string;
  trainerNote: string;
  trainerNoteTamil?: string;
  safetyRules: Array<{
    title: string;
    detail: string;
    tamil?: string;
  }>;
  reminders: string[];
  references?: Array<{ label: string; url: string }>;
}

export const CATEGORY_PRESCRIPTIONS: Partial<
  Record<WorkoutCategory, CategoryPrescriptionGuide>
> = {
  Legs: {
    category: 'Legs',
    title: 'Legs Workout Prescription',
    subtitle: 'Quads · Hamstrings · Glutes · Calves (39 Exercise Variations)',
    tamilSummary:
      'கால் தசைகள்: பல வகை பயிற்சிகள், pictures, sets, reps, எளிய தமிழ் விளக்கம். உங்கள் Gym-ல் உள்ள machine, dumbbell, bar, cable-க்கு ஏற்ப 2–4 exercises மட்டும் தேர்வு செய்யுங்கள்.',
    warmUp: '5–10 min Warm-up',
    volumePerExercise: '2–3 sets per chosen exercise',
    repQuality: 'Controlled quality reps',
    weeklyFrequency: 'Up to 2× / week with recovery',
    selectionRule:
      'Do not perform all 39 variations in one session! Choose 2–4 exercises suited to your equipment, focus on form first, then add weight gradually.',
    trainerNote:
      'During squats and leg press, keep knees tracking in line with your toes; do not rush weight increases. Stop immediately and consult a trainer if sharp joint pain occurs.',
    trainerNoteTamil:
      'Squat / leg press செய்யும்போது முழங்கால்கள் கால்விரல்கள் நோக்கியே செல்ல வேண்டும்; எடையை உடனே அதிகப்படுத்தாதீர்கள். கூர்மையான வலி ஏற்பட்டால் உடனே நிறுத்தி trainer-ஐ அணுகுங்கள்.',
    safetyRules: [
      {
        title: '1. Choose Exercises Wisely',
        detail:
          'Pick only 2–4 exercises matching your gym equipment. You do not need 5 similar variations in one workout.',
        tamil:
          'உங்கள் Gym-ல் உள்ள equipment-க்கு ஏற்ற 2–4 exercises மட்டும் தேர்வு செய்யுங்கள்.',
      },
      {
        title: '2. Good Technique First',
        detail:
          'Move slowly and stay in control through the full range of motion. Ask a trainer to check your form.',
        tamil:
          'மெதுவாகச் செய்யுங்கள். முழு movement-லும் கட்டுப்பாடு வேண்டும்.',
      },
      {
        title: '3. Add Weight Gradually',
        detail:
          'Only increase load slightly once target reps feel comfortable with solid form.',
        tamil:
          'குறித்த reps எளிதாகவும் நல்ல form-உடனும் வந்தால் சிறிது எடை அதிகரிக்கலாம்.',
      },
      {
        title: '4. Fat Loss + Muscle Growth',
        detail:
          'Training a muscle does not spot-reduce fat there alone; combine strength training, walking, and nutrition.',
        tamil:
          'உணவு, நடைப்பயிற்சி, strength training ஆகியவை இணைந்து உதவும்.',
      },
    ],
    reminders: [
      'Get adequate sleep and include sufficient protein in daily meals.',
      'Allow recovery days when legs feel fatigued; train legs up to 2×/week based on your total split.',
      'Distinguish normal muscular effort from sharp joint pain.',
      'Use a trainer or spotter / safety bars for heavy free-weight squats and RDLs.',
    ],
    references: [
      {
        label: 'ACE Exercise Library',
        url: 'https://www.acefitness.org/resources/everyone/exercise-library/',
      },
      {
        label: 'ACSM Resistance Training',
        url: 'https://www.acsm.org/',
      },
    ],
  },
};
