CREATE TYPE "MessageAuthor" AS ENUM ('CUSTOMER', 'STAFF');
CREATE TYPE "MessageEmailStatus" AS ENUM ('NOT_REQUESTED', 'PENDING', 'ACCEPTED', 'FAILED');

CREATE TABLE "RequestMessage" (
    "id" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "author" "MessageAuthor" NOT NULL,
    "body" TEXT NOT NULL,
    "emailStatus" "MessageEmailStatus" NOT NULL DEFAULT 'NOT_REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RequestMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RequestMessage_enquiryId_createdAt_idx" ON "RequestMessage"("enquiryId", "createdAt");
ALTER TABLE "RequestMessage" ADD CONSTRAINT "RequestMessage_enquiryId_fkey"
    FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
