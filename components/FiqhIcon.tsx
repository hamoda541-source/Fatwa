import React from 'react';
import { FiqhCategory } from '../types';
import { PurityIcon } from './icons/PurityIcon';
import { PrayerIcon } from './icons/PrayerIcon';
import { ZakatIcon } from './icons/ZakatIcon';
import { FastingIcon } from './icons/FastingIcon';
import { HajjIcon } from './icons/HajjIcon';
import { FinancialIcon } from './icons/FinancialIcon';
import { MarriageIcon } from './icons/MarriageIcon';
import { FoodIcon } from './icons/FoodIcon';
import { CategoryIcon } from './icons/CategoryIcon'; // Fallback

interface FiqhIconProps extends React.SVGProps<SVGSVGElement> {
  category: FiqhCategory;
}

export const FiqhIcon: React.FC<FiqhIconProps> = ({ category, ...props }) => {
  switch (category) {
    case 'الطهارة':
      return <PurityIcon {...props} />;
    case 'الصلاة':
      return <PrayerIcon {...props} />;
    case 'الزكاة':
      return <ZakatIcon {...props} />;
    case 'الصيام':
      return <FastingIcon {...props} />;
    case 'الحج':
      return <HajjIcon {...props} />;
    case 'المعاملات المالية':
      return <FinancialIcon {...props} />;
    case 'الزواج والطلاق':
      return <MarriageIcon {...props} />;
    case 'الأطعمة والأشربة':
      return <FoodIcon {...props} />;
    default:
      return <CategoryIcon {...props} />;
  }
};
