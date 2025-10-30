import { MasterFormatDivision, MasterFormatCategory, Trade } from '@/types';
import masterformatData from '@/tmp/masterformat-2020.json';

function generateGroupId(code: string): string {
  return code.replace(/\s/g, '');
}

export function transformMasterFormatData(): MasterFormatDivision[] {
  const divisions: MasterFormatDivision[] = [];

  masterformatData.divisions.forEach((division) => {
    const divisionId = generateGroupId(division.code);
    
    const categoryMap = new Map<string, MasterFormatCategory>();

    division.sections.forEach((section) => {
      const parts = section.code.split(' ');
      const categoryCode = parts.slice(0, 2).join(' ');
      const categoryId = generateGroupId(categoryCode);

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          id: categoryId,
          code: categoryCode,
          title: `${categoryCode} - ${getCategoryTitle(categoryCode, division.sections)}`,
          divisionId: divisionId,
          divisionCode: division.code,
          trades: []
        });
      }

      const category = categoryMap.get(categoryId)!;
      category.trades.push({
        id: generateGroupId(section.code),
        code: section.code,
        title: section.title,
        categoryId: categoryId,
        categoryCode: categoryCode,
        divisionId: divisionId,
        divisionCode: division.code
      });
    });

    divisions.push({
      id: divisionId,
      code: division.code,
      title: division.title,
      categories: Array.from(categoryMap.values())
    });
  });

  return divisions;
}

function getCategoryTitle(categoryCode: string, sections: { code: string; title: string }[]): string {
  const categoryCodeNormalized = categoryCode.replace(/\s/g, '');
  
  for (const section of sections) {
    const sectionCodeStart = section.code.split(' ').slice(0, 2).join('').replace(/\s/g, '');
    if (sectionCodeStart === categoryCodeNormalized && section.code.endsWith('00')) {
      const titleParts = section.title.split(' for ');
      if (titleParts.length > 1) {
        return titleParts[titleParts.length - 1];
      }
      return section.title;
    }
  }
  
  return 'General';
}

export function getMasterFormatDivisions(): MasterFormatDivision[] {
  return transformMasterFormatData();
}

export function getAllTrades(): Trade[] {
  const divisions = transformMasterFormatData();
  const trades: Trade[] = [];
  
  divisions.forEach(division => {
    division.categories.forEach(category => {
      trades.push(...category.trades);
    });
  });
  
  return trades;
}

export function getTradesByDivision(divisionId: string): Trade[] {
  const divisions = transformMasterFormatData();
  const division = divisions.find(d => d.id === divisionId);
  
  if (!division) return [];
  
  const trades: Trade[] = [];
  division.categories.forEach(category => {
    trades.push(...category.trades);
  });
  
  return trades;
}

export function getTradesByCategory(categoryId: string): Trade[] {
  const divisions = transformMasterFormatData();
  
  for (const division of divisions) {
    const category = division.categories.find(c => c.id === categoryId);
    if (category) {
      return category.trades;
    }
  }
  
  return [];
}
