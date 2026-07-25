export interface CategoryImportRow {
  [key: string]: string | number | boolean | null | undefined;
}

export interface ParsedCategoryImport {
  name: string;
  parentId: number | null;
  parentName?: string;
  description?: string;
  isActive?: boolean;
  metadata?: Record<string, string | number | boolean | undefined>;
}

const normalizeBoolean = (
  value: string | number | boolean | null | undefined,
): boolean | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (
      ['true', '1', 'yes', 'y', 'active', 'enable', 'enabled'].includes(
        normalized,
      )
    ) {
      return true;
    }
    if (
      ['false', '0', 'no', 'n', 'inactive', 'disable', 'disabled'].includes(
        normalized,
      )
    ) {
      return false;
    }
  }
  return undefined;
};

const normalizeHeaderKey = (key: string): string => {
  return key
    .replace(/[\uFEFF]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
};

export const normalizeCategoryImportRow = (
  row: CategoryImportRow,
): ParsedCategoryImport => {
  const metadata: Record<string, string | number | boolean | undefined> = {};
  const directFieldMap: Record<string, string> = {
    name: 'name',
    title: 'name',
    categoryname: 'name',
    parent: 'parentName',
    parentname: 'parentName',
    parentid: 'parentId',
    parent_id: 'parentId',
    description: 'description',
    isactive: 'isActive',
    active: 'isActive',
    enabled: 'isActive',
    icon: 'icon',
    color: 'color',
    bannerurl: 'bannerUrl',
    isfeatured: 'isFeatured',
    featured: 'isFeatured',
    seotitle: 'seoTitle',
    seodescription: 'seoDescription',
  };

  const normalized: ParsedCategoryImport = {
    name: '',
    parentId: null,
    parentName: undefined,
    description: undefined,
    isActive: true,
    metadata: {},
  };

  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = normalizeHeaderKey(key);
    const targetField = directFieldMap[normalizedKey];

    if (!targetField) {
      continue;
    }

    if (targetField === 'name') {
      normalized.name = String(value ?? '').trim();
    } else if (targetField === 'parentName') {
      normalized.parentName = String(value ?? '').trim() || undefined;
    } else if (targetField === 'parentId') {
      if (value === null || value === undefined || value === '') {
        normalized.parentId = null;
      } else {
        const parsedParentId = Number(value);
        normalized.parentId = Number.isNaN(parsedParentId)
          ? null
          : parsedParentId;
      }
    } else if (targetField === 'description') {
      normalized.description = String(value ?? '').trim() || undefined;
    } else if (targetField === 'isActive') {
      const boolValue = normalizeBoolean(value);
      if (boolValue !== undefined) {
        normalized.isActive = boolValue;
      }
    } else if (targetField === 'icon') {
      metadata.icon = typeof value === 'string' ? value : String(value ?? '');
    } else if (targetField === 'color') {
      metadata.color = typeof value === 'string' ? value : String(value ?? '');
    } else if (targetField === 'bannerUrl') {
      metadata.bannerUrl =
        typeof value === 'string' ? value : String(value ?? '');
    } else if (targetField === 'isFeatured') {
      const boolValue = normalizeBoolean(value);
      if (boolValue !== undefined) {
        metadata.isFeatured = boolValue;
      }
    } else if (targetField === 'seoTitle') {
      metadata.seoTitle =
        typeof value === 'string' ? value : String(value ?? '');
    } else if (targetField === 'seoDescription') {
      metadata.seoDescription =
        typeof value === 'string' ? value : String(value ?? '');
    }
  }

  if (Object.keys(metadata).length > 0) {
    normalized.metadata = metadata;
  }

  return normalized;
};
