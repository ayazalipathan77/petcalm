import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';

interface Section {
  id: string;
  title: string;
  content: string;
}

const sections: Section[] = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    content:
      'By downloading, installing, or using PetCalm ("App"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the App.\n\nThese Terms apply to all users of the App, including free and paid (Pro) subscribers.',
  },
  {
    id: 'description',
    title: '2. Description of Service',
    content:
      'PetCalm is a pet anxiety management application that provides:\n\n• Calming soundscapes and audio tools\n• Evidence-based training programs\n• Behavior incident logging\n• AI-powered wellness insights (Pro feature)\n• Mood and schedule tracking\n\nPetCalm is a wellness tool and does NOT constitute veterinary advice, diagnosis, or treatment. Always consult a licensed veterinarian for medical concerns about your pet.',
  },
  {
    id: 'subscriptions',
    title: '3. Subscriptions & In-App Purchases',
    content:
      'PetCalm offers a free tier and a Pro subscription available as:\n\n• Monthly plan: $4.99/month\n• Annual plan: $34.99/year (includes 7-day free trial)\n• Lifetime plan: $49.99 (one-time purchase)\n\nSubscriptions are billed through the Google Play Store. Your subscription automatically renews unless cancelled at least 24 hours before the end of the current period. You can manage or cancel your subscription at any time via the Google Play Store account settings.\n\nRefunds are subject to the Google Play Store refund policy. PetCalm does not directly process refunds.',
  },
  {
    id: 'restore',
    title: '4. Restoring Purchases',
    content:
      'If you reinstall the App or switch devices, you can restore your previous Pro purchase using the "Restore Purchases" option in the Profile screen. Restored purchases are verified through the Google Play Store. Purchases are tied to your Google Play account and cannot be transferred between accounts.',
  },
  {
    id: 'medical',
    title: '5. Medical Disclaimer',
    content:
      'The content provided in PetCalm — including training programs, supplement information, wellness guides, and AI-generated insights — is for general informational and educational purposes only.\n\nThis App is NOT a substitute for professional veterinary care. PetCalm does not provide veterinary diagnosis, prescribe treatments, or replace the advice of a licensed veterinarian or veterinary behaviorist (DACVB).\n\nIf your pet displays severe anxiety, aggression, self-harm, or sudden behavioral changes, seek immediate veterinary attention.',
  },
  {
    id: 'ai',
    title: '6. AI-Generated Content',
    content:
      'PetCalm uses Google\'s Gemini AI to generate personalized wellness reports and behavior analysis (Pro features). AI-generated content:\n\n• Is based solely on data you input into the App\n• May not be accurate, complete, or applicable to your specific pet\n• Should not replace professional veterinary judgment\n• Is transmitted to Google\'s servers when generated (see Privacy Policy)\n\nPetCalm is not responsible for decisions made based on AI-generated content.',
  },
  {
    id: 'data',
    title: '7. Data & Privacy',
    content:
      'Your use of the App is also governed by our Privacy Policy, which describes how your data is collected, stored, and used. Key points:\n\n• All personal data (pet profiles, logs, photos) is stored locally on your device\n• No personal data is uploaded to PetCalm servers\n• AI Insights transmit anonymized behavior summaries to Google\'s Gemini API\n\nYou have the right to delete all your data at any time using the "Delete All My Data" option in the Profile screen.',
  },
  {
    id: 'conduct',
    title: '8. Acceptable Use',
    content:
      'You agree not to:\n\n• Use the App for any unlawful purpose\n• Attempt to reverse-engineer, decompile, or extract source code from the App\n• Resell, redistribute, or sublicense access to Pro features\n• Use the App in any way that could damage or overload our infrastructure\n• Share AI Insights externally in a way that misrepresents them as professional veterinary advice',
  },
  {
    id: 'ip',
    title: '9. Intellectual Property',
    content:
      'All content within PetCalm — including training program descriptions, audio files, illustrations, and text — is owned by or licensed to PetCalm and is protected by copyright and intellectual property laws.\n\nYou are granted a limited, non-exclusive, non-transferable license to use the App for personal, non-commercial purposes. This license does not include the right to copy, modify, distribute, or commercially exploit any content.',
  },
  {
    id: 'liability',
    title: '10. Limitation of Liability',
    content:
      'To the fullest extent permitted by applicable law, PetCalm and its developers shall not be liable for:\n\n• Any indirect, incidental, or consequential damages arising from use of the App\n• Loss of pet behavioral data due to device failure or App errors\n• Outcomes from following training programs or supplement recommendations\n• Decisions made based on AI-generated insights\n\nThe App is provided "as is" without warranties of any kind, express or implied.',
  },
  {
    id: 'changes',
    title: '11. Changes to Terms',
    content:
      'We may update these Terms from time to time. When we do, we will revise the "Last updated" date at the bottom of this page. Continued use of the App after changes constitutes your acceptance of the new Terms.\n\nFor significant changes, we will make reasonable efforts to notify you within the App.',
  },
  {
    id: 'contact',
    title: '12. Contact',
    content:
      'If you have questions about these Terms, please contact us:\n\nEmail: ayazpathan77@gmail.com\n\nLast updated: March 2026',
  },
];

export const Terms: React.FC = () => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ acceptance: true });

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="pb-24 pt-6 px-6 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <FileText size={20} className="text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-neutral-text">Terms of Service</h1>
          <p className="text-xs text-neutral-subtext">Please read these terms carefully</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar -mx-6 px-6 pb-6 space-y-3">
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 mb-4">
          <p className="text-sm text-primary font-medium">
            PetCalm is a wellness tool, not a veterinary service. These terms govern your use of the App and its Pro features.
          </p>
        </div>

        {sections.map((section) => (
          <div key={section.id} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            <button
              onClick={() => toggle(section.id)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="font-semibold text-sm text-neutral-text">{section.title}</span>
              {expanded[section.id] ? (
                <ChevronUp size={18} className="text-neutral-subtext flex-shrink-0" />
              ) : (
                <ChevronDown size={18} className="text-neutral-subtext flex-shrink-0" />
              )}
            </button>
            {expanded[section.id] && (
              <div className="px-4 pb-4">
                <p className="text-sm text-neutral-subtext whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
