export type FilterCriteria = {
  search?: string;
  dateRange?: { start: string; end: string };
  status?: string[];
  severity?: string[];
  assignedTo?: string[];
  building?: string;
  floor?: string;
  trade?: string;
};

export function applyFilters<T extends Record<string, any>>(
  items: T[],
  criteria: FilterCriteria
): T[] {
  let filtered = [...items];

  if (criteria.search) {
    const searchLower = criteria.search.toLowerCase();
    filtered = filtered.filter(item =>
      Object.values(item).some(value =>
        String(value).toLowerCase().includes(searchLower)
      )
    );
  }

  if (criteria.dateRange) {
    const { start, end } = criteria.dateRange;
    filtered = filtered.filter(item => {
      const itemDate = item.date || item.createdAt || '';
      return itemDate >= start && itemDate <= end;
    });
  }

  if (criteria.status && criteria.status.length > 0) {
    filtered = filtered.filter(item => criteria.status!.includes(item.status));
  }

  if (criteria.severity && criteria.severity.length > 0) {
    filtered = filtered.filter(item =>
      criteria.severity!.includes(item.severity)
    );
  }

  if (criteria.assignedTo && criteria.assignedTo.length > 0) {
    filtered = filtered.filter(item =>
      criteria.assignedTo!.includes(item.assignedTo || item.assignedToId)
    );
  }

  if (criteria.building) {
    filtered = filtered.filter(item => item.buildingId === criteria.building);
  }

  if (criteria.floor) {
    filtered = filtered.filter(item => item.floorId === criteria.floor);
  }

  if (criteria.trade) {
    filtered = filtered.filter(item => item.trade === criteria.trade);
  }

  return filtered;
}

export function detectDuplicates<T extends Record<string, any>>(
  newItem: T,
  existingItems: T[],
  compareFields: string[]
): T | null {
  const duplicate = existingItems.find(existing => {
    return compareFields.every(field => {
      const newValue = String(newItem[field]).toLowerCase().trim();
      const existingValue = String(existing[field]).toLowerCase().trim();
      return newValue === existingValue;
    });
  });

  return duplicate || null;
}

export function fuzzyMatch(text: string, search: string): boolean {
  const textLower = text.toLowerCase();
  const searchLower = search.toLowerCase();
  
  const words = searchLower.split(' ');
  return words.every(word => textLower.includes(word));
}

export function sortBy<T>(
  items: T[],
  field: keyof T,
  order: 'asc' | 'desc' = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];
    
    if (aVal === bVal) return 0;
    
    const comparison = aVal < bVal ? -1 : 1;
    return order === 'asc' ? comparison : -comparison;
  });
}
