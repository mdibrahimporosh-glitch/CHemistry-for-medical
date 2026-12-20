import type { ChapterMeta } from '../types/chemistry';
import { TYPES_CH1 } from './types_ch1';
import { TYPES_CH2 } from './types_ch2';
import { TYPES_CH3 } from './types_ch3';

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch1',
    rank: 1,
    title: 'পরিবেশ রসায়ন',
    paperLabel: '২য় পত্র, অধ্যায় ১',
    matQuestionCount10Yr: 41,
    everyYearText: '১০/১০ বছর কমন',
    coreStrength: 'গ্যাস সূত্রের কাটাকাটি অঙ্ক, অ্যাসিড-ক্ষার তত্ত্ব, গ্রিনহাউস ও পানির মানদণ্ড (DO/BOD/COD)',
    types: TYPES_CH1,
  },
  {
    id: 'ch2',
    rank: 2,
    title: 'গুণগত রসায়ন',
    paperLabel: '১ম পত্র, অধ্যায় ২',
    matQuestionCount10Yr: 27,
    everyYearText: '১০/১০ বছর কমন',
    coreStrength: 'কোয়ান্টাম সংখ্যা, বর্ণালি, Kₛₚ সরাসরি সূত্র, শিখা পরীক্ষা ও আয়ন শনাক্তকরণ',
    types: TYPES_CH2,
  },
  {
    id: 'ch3',
    rank: 3,
    title: 'রাসায়নিক পরিবর্তন',
    paperLabel: '১ম পত্র, অধ্যায় ৪',
    matQuestionCount10Yr: 26,
    everyYearText: '১০/১০ বছর কমন',
    coreStrength: 'ক্যালকুলেটর-ফ্রি pH/pOH শর্টকাট, Kₚ/K_c, লা-শাতেলিয়ার নীতি, বাফার ও প্রশমন তাপ',
    types: TYPES_CH3,
  },
];
