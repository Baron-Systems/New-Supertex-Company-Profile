-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL DEFAULT '',
    "descriptionAr" TEXT NOT NULL DEFAULT '',
    "image" TEXT,
    "origin" TEXT,
    "units" TEXT NOT NULL DEFAULT 'piece',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Product" ("category", "createdAt", "descriptionAr", "descriptionEn", "featured", "id", "image", "nameAr", "nameEn", "origin", "published", "slug", "sortOrder", "updatedAt") SELECT "category", "createdAt", "descriptionAr", "descriptionEn", "featured", "id", "image", "nameAr", "nameEn", "origin", "published", "slug", "sortOrder", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_category_published_idx" ON "Product"("category", "published");
CREATE INDEX "Product_featured_published_idx" ON "Product"("featured", "published");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
