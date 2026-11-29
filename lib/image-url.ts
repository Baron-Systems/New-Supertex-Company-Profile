export const imageUrl = (name: string | null | undefined) => (name ? `/uploads/${name}` : null);
