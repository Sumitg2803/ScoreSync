import React from 'react';
import { NewYearScene } from './NewYearScene';
import { MakarSankrantiScene } from './MakarSankrantiScene';
import { TricolorScene } from './TricolorScene';
import { ValentinesScene } from './ValentinesScene';
import { MahaShivratriScene } from './MahaShivratriScene';
import { HoliScene } from './HoliScene';
import { MaharashtraDayScene } from './MaharashtraDayScene';
import { NavratriScene } from './NavratriScene';
import { RakshaBandhanScene } from './RakshaBandhanScene';
import { JanmashtamiScene } from './JanmashtamiScene';
import { GaneshChaturthiScene } from './GaneshChaturthiScene';
import { HalloweenScene } from './HalloweenScene';
import { DiwaliScene } from './DiwaliScene';
import { ChristmasScene } from './ChristmasScene';
import { CricketFeverScene } from './CricketFeverScene';
import { BirthdayScene } from './BirthdayScene';
import { PartyScene } from './PartyScene';

interface FestiveSceneRendererProps {
  themeId: string;
}

export const FestiveSceneRenderer: React.FC<FestiveSceneRendererProps> = ({ themeId }) => {
  switch (themeId) {
    case 'new_year':
      return <NewYearScene />;
    case 'makar_sankranti':
      return <MakarSankrantiScene />;
    case 'republic_independence':
      return <TricolorScene />;
    case 'valentines':
      return <ValentinesScene />;
    case 'maha_shivratri':
      return <MahaShivratriScene />;
    case 'holi':
      return <HoliScene />;
    case 'maharashtra_day':
      return <MaharashtraDayScene />;
    case 'navratri':
      return <NavratriScene />;
    case 'raksha_bandhan':
      return <RakshaBandhanScene />;
    case 'janmashtami':
      return <JanmashtamiScene />;
    case 'ganesh_chaturthi':
      return <GaneshChaturthiScene />;
    case 'halloween':
      return <HalloweenScene />;
    case 'diwali':
      return <DiwaliScene />;
    case 'christmas':
      return <ChristmasScene />;
    case 'cricket_fever':
      return <CricketFeverScene />;
    case 'birthday':
      return <BirthdayScene />;
    case 'party':
      return <PartyScene />;
    default:
      return null;
  }
};
