import { LanguageCode } from './ancientEngine';

export interface UiStrings {
  navDecode: string;
  navSystems: string;
  navTimeline: string;
  navMentor: string;
  navAcademy: string;
  navDashboard: string;
  signIn: string;
  heroHeadline: string;
  heroSubheadline: string;
  brandPositioning: string;
  formTitle: string;
  fullNameLabel: string;
  dobLabel: string;
  birthTimeLabel: string;
  birthPlaceLabel: string;
  concernLabel: string;
  optionalTag: string;
  generateFreeCta: string;
  generatingLabel: string;
  freeReportTitle: string;
  premiumTitle: string;
  downloadPdf: string;
  saveToHistory: string;
  savedLabel: string;
  mentorPlaceholder: string;
  sendMessage: string;
  academyTitle: string;
  dashboardTitle: string;
  comparisonTitle: string;
  timelineTitle: string;
}

export const TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  en: {
    navDecode: 'Decode',
    navSystems: 'Systems',
    navTimeline: 'Timeline',
    navMentor: 'AI Mentor',
    navAcademy: 'Academy',
    navDashboard: 'Dashboard',
    signIn: 'Sign In',
    heroHeadline: 'Decode Your True Direction.',
    heroSubheadline:
      'AI-powered ancient intelligence inspired by Lal Kitab and Bhrigu Nandi systems.',
    brandPositioning: 'Ancient Wisdom. AI Intelligence. Human Clarity.',
    formTitle: 'Begin Your Free Pattern Reading',
    fullNameLabel: 'Full Name',
    dobLabel: 'Date of Birth',
    birthTimeLabel: 'Birth Time',
    birthPlaceLabel: 'Birth Place',
    concernLabel: 'Current Life Reflection',
    optionalTag: 'Optional',
    generateFreeCta: 'Generate Free Intelligence Report',
    generatingLabel: 'Synthesizing Lal Kitab & Bhrigu Nandi patterns...',
    freeReportTitle: 'Your Pattern Intelligence Summary',
    premiumTitle: 'Deepen Your Pattern Architecture',
    downloadPdf: 'Download PDF Report',
    saveToHistory: 'Save to Dashboard',
    savedLabel: 'Saved to Dashboard',
    mentorPlaceholder: 'Ask about your career rhythm, emotional patterns, relationships, or current cycle...',
    sendMessage: 'Ask Mentor',
    academyTitle: 'Ancient Pattern Academy',
    dashboardTitle: 'Personal Clarity Dashboard',
    comparisonTitle: 'Multi-System Intelligence Comparison',
    timelineTitle: 'Life Cycles & Planetary Progression Engine',
  },
  hi: {
    navDecode: 'विश्लेषण',
    navSystems: 'पद्धतियाँ',
    navTimeline: 'समयचक्र',
    navMentor: 'एआई मार्गदर्शक',
    navAcademy: 'अकादमी',
    navDashboard: 'डैशबोर्ड',
    signIn: 'साइन इन',
    heroHeadline: 'अपनी सच्ची दिशा को समझें।',
    heroSubheadline:
      'लाल किताब और भृगु नंदी नाड़ी से प्रेरित एआई-आधारित प्राचीन पैटर्न बुद्धिमत्ता।',
    brandPositioning: 'प्राचीन ज्ञान। एआई बुद्धिमत्ता। मानवीय स्पष्टता।',
    formTitle: 'अपना निःशुल्क पैटर्न विश्लेषण प्रारंभ करें',
    fullNameLabel: 'पूरा नाम',
    dobLabel: 'जन्म तिथि',
    birthTimeLabel: 'जन्म समय',
    birthPlaceLabel: 'जन्म स्थान',
    concernLabel: 'वर्तमान जीवन प्रश्न',
    optionalTag: 'वैकल्पिक',
    generateFreeCta: 'निःशुल्क रिपोर्ट प्राप्त करें',
    generatingLabel: 'लाल किताब और भृगु नंदी पैटर्न का विश्लेषण हो रहा है...',
    freeReportTitle: 'आपका पैटर्न बुद्धिमत्ता सारांश',
    premiumTitle: 'गहन प्राचीन पैटर्न स्तर अनलॉक करें',
    downloadPdf: 'पीडीएफ रिपोर्ट डाउनलोड करें',
    saveToHistory: 'डैशबोर्ड में सहेजें',
    savedLabel: 'सहेजा गया',
    mentorPlaceholder: 'अपने करियर, भावनात्मक पैटर्न, रिश्तों या वर्तमान चक्र के बारे में पूछें...',
    sendMessage: 'पूछें',
    academyTitle: 'प्राचीन पैटर्न अकादमी',
    dashboardTitle: 'व्यक्तिगत स्पष्टता डैशबोर्ड',
    comparisonTitle: 'बहु-पद्धति पैटर्न तुलना',
    timelineTitle: 'जीवन चक्र और ग्रह गति इंजन',
  },
  hinglish: {
    navDecode: 'Decode',
    navSystems: 'Systems',
    navTimeline: 'Timeline',
    navMentor: 'AI Mentor',
    navAcademy: 'Academy',
    navDashboard: 'Dashboard',
    signIn: 'Sign In',
    heroHeadline: 'Apni True Direction Decode Karein.',
    heroSubheadline:
      'Lal Kitab aur Bhrigu Nandi Nadi se inspired AI-powered ancient pattern intelligence.',
    brandPositioning: 'Ancient Wisdom. AI Intelligence. Human Clarity.',
    formTitle: 'Apni Free Pattern Reading Shuru Karein',
    fullNameLabel: 'Poora Naam (Full Name)',
    dobLabel: 'Date of Birth',
    birthTimeLabel: 'Birth Time',
    birthPlaceLabel: 'Birth Place',
    concernLabel: 'Abhi Ka Sabse Bada Sawaal',
    optionalTag: 'Optional',
    generateFreeCta: 'Free Pattern Report Banayein',
    generatingLabel: 'Lal Kitab aur Bhrigu Nandi patterns decode ho rahe hain...',
    freeReportTitle: 'Aapka Pattern Intelligence Summary',
    premiumTitle: 'Deep Pattern Layers Unlock Karein',
    downloadPdf: 'PDF Report Download Karein',
    saveToHistory: 'Dashboard Mein Save Karein',
    savedLabel: 'Saved',
    mentorPlaceholder: 'Apne career, emotional patterns, relationships ya current cycle ke baare mein poochein...',
    sendMessage: 'Poochein',
    academyTitle: 'Ancient Pattern Academy',
    dashboardTitle: 'Personal Clarity Dashboard',
    comparisonTitle: 'Multi-System Pattern Comparison',
    timelineTitle: 'Life Cycles & Progression Engine',
  },
};
