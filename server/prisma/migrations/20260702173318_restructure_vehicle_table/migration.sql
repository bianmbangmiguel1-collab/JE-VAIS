/*
  Warnings:

  - You are about to drop the column `drivingLicenseUrl` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleDocUrl` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleModel` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `vehiclePlate` on the `User` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "vehicleType" TEXT,
    "vehiclePlate" TEXT,
    "brand" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "exteriorPhotoUrl" TEXT,
    "interiorPhotoUrl" TEXT,
    "registrationDocUrl" TEXT,
    "insuranceDocUrl" TEXT,
    "technicalVisitUrl" TEXT,
    "driverLicenseUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Vehicle_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'customer',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "profilePhoto" TEXT,
    "cniUrl" TEXT,
    "selfieUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "courierStatus" TEXT DEFAULT 'pending'
);
INSERT INTO "new_User" ("cniUrl", "courierStatus", "createdAt", "email", "firstName", "id", "isVerified", "lastName", "password", "phone", "profilePhoto", "role", "selfieUrl", "updatedAt") SELECT "cniUrl", "courierStatus", "createdAt", "email", "firstName", "id", "isVerified", "lastName", "password", "phone", "profilePhoto", "role", "selfieUrl", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_userId_key" ON "Vehicle"("userId");
