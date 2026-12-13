import type { Metadata } from 'next';
import GlossaryClient from './GlossaryClient';

export const metadata: Metadata = {
  title: 'DC Continuity Glossary',
  description:
    'Searchable A–Z glossary explaining Crisis events, Speed Force, Elseworlds, Soft Canon, DCU vs. DCEU, and where each concept appears.',
  alternates: { canonical: '/glossary' },
};

export default function GlossaryPage() {
  return <GlossaryClient />;
}
