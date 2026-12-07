-- CreateTable
CREATE TABLE "User" (
    "user_id" SERIAL NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "account_status" TEXT NOT NULL DEFAULT 'active',

    CONSTRAINT "User_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "ItemReport" (
    "report_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "item_type" TEXT NOT NULL,
    "item_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "color" TEXT,
    "brand" TEXT,
    "location" TEXT NOT NULL,
    "report_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date_lost_found" TIMESTAMP(3) NOT NULL,
    "photo_reference" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Reported',

    CONSTRAINT "ItemReport_pkey" PRIMARY KEY ("report_id")
);

-- CreateTable
CREATE TABLE "Match" (
    "match_id" SERIAL NOT NULL,
    "lost_report_id" INTEGER NOT NULL,
    "found_report_id" INTEGER NOT NULL,
    "match_score" DOUBLE PRECISION NOT NULL,
    "match_status" TEXT NOT NULL DEFAULT 'Potential',
    "notification_status" TEXT NOT NULL DEFAULT 'Pending',

    CONSTRAINT "Match_pkey" PRIMARY KEY ("match_id")
);

-- CreateTable
CREATE TABLE "Claim" (
    "claim_id" SERIAL NOT NULL,
    "report_id" INTEGER NOT NULL,
    "claimant_user_id" INTEGER NOT NULL,
    "proof_description" TEXT NOT NULL,
    "proof_attachment" TEXT,
    "claim_status" TEXT NOT NULL DEFAULT 'Pending',
    "decision_date" TIMESTAMP(3),

    CONSTRAINT "Claim_pkey" PRIMARY KEY ("claim_id")
);

-- CreateTable
CREATE TABLE "ActivityLog" (
    "log_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "report_id" INTEGER,
    "action" TEXT NOT NULL,
    "action_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("log_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "ItemReport" ADD CONSTRAINT "ItemReport_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_lost_report_id_fkey" FOREIGN KEY ("lost_report_id") REFERENCES "ItemReport"("report_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_found_report_id_fkey" FOREIGN KEY ("found_report_id") REFERENCES "ItemReport"("report_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "ItemReport"("report_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_claimant_user_id_fkey" FOREIGN KEY ("claimant_user_id") REFERENCES "User"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "ItemReport"("report_id") ON DELETE SET NULL ON UPDATE CASCADE;
