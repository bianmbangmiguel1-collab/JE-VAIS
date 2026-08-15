-- AlterTable
ALTER TABLE "User" ADD COLUMN "courierStatus" TEXT DEFAULT 'pending';
ALTER TABLE "User" ADD COLUMN "drivingLicenseUrl" TEXT;
ALTER TABLE "User" ADD COLUMN "vehicleDocUrl" TEXT;
ALTER TABLE "User" ADD COLUMN "vehicleModel" TEXT;
ALTER TABLE "User" ADD COLUMN "vehiclePlate" TEXT;
