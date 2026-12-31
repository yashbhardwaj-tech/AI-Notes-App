import { NoteInput } from '../services/notes.service.js';

/** Sample notes for the "Try the demo" account, picked to show search and chat. */
export const DEMO_NOTES: NoteInput[] = [
  {
    title: 'Release plan v2.0',
    content:
      'Release date: Friday 16 January.\nBefore release: fix the login bug, finish dark mode, update the README.\nRahul tests the payment flow on Thursday. Demo to the client on Monday 19 January.',
    tag: 'Work',
  },
  {
    title: 'Manali trip packing list',
    content:
      'Trip from 2 to 6 February with college friends.\nPack: warm jacket, gloves, woollen socks, power bank, trekking shoes, medicines.\nBook the Volvo bus from Delhi by 20 January. Budget: 12,000 rupees per person.',
    tag: 'Personal',
  },
  {
    title: 'React interview prep',
    content:
      'useState stores data that changes. useEffect runs after render, for API calls and timers; return a cleanup function.\nuseMemo caches a calculated value, useCallback caches a function.\nKeys help React know which list items changed. Practise: debounce, custom hooks, context.',
    tag: 'Study',
  },
  {
    title: 'Monthly budget',
    content:
      'Salary: 45,000. Rent 12,000, groceries 5,000, travel 3,000, phone and internet 1,000.\nSave 10,000 every month in a mutual fund SIP and keep 5,000 as emergency money.',
    tag: 'Personal',
  },
  {
    title: 'SQL indexes',
    content:
      'An index makes WHERE and ORDER BY fast, like the index at the back of a book.\nB-tree is the default index. Too many indexes slow down INSERT and UPDATE.\nUse EXPLAIN ANALYZE to see if a query uses the index.',
    tag: 'Study',
  },
  {
    title: 'Gym routine',
    content:
      'Monday: chest and triceps. Wednesday: back and biceps. Friday: legs and shoulders.\nRun 3 km on Tuesday and Thursday. Drink 3 litres of water and sleep 8 hours.',
    tag: 'Personal',
  },
  {
    title: 'Team meeting notes',
    content:
      'Sprint goal: launch AI search. Priya owns the API, I own the frontend.\nBlocker: Gemini rate limits, so we add caching. Next meeting on Wednesday at 11 am.',
    tag: 'Work',
  },
];
