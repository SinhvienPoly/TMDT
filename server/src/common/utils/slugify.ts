/**
 * Chuyển tên sản phẩm (kể cả tiếng Việt có dấu) thành slug URL-friendly.
 * vd: "Bàn phím cơ AKKO 87 phím" -> "ban-phim-co-akko-87-phim"
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // bỏ dấu tiếng Việt
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
