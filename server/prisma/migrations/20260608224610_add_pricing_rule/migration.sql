-- CreateTable
CREATE TABLE "PricingRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "originCity" TEXT NOT NULL,
    "destinationCity" TEXT NOT NULL,
    "basePrice" REAL NOT NULL DEFAULT 0,
    "pricePerKg" REAL NOT NULL DEFAULT 0,
    "packageTypeId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PricingRule_packageTypeId_fkey" FOREIGN KEY ("packageTypeId") REFERENCES "PackageType" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
