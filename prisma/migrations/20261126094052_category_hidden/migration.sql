-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CategorySetting" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "image" TEXT,
    "hidden" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_CategorySetting" ("image", "key") SELECT "image", "key" FROM "CategorySetting";
DROP TABLE "CategorySetting";
ALTER TABLE "new_CategorySetting" RENAME TO "CategorySetting";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
