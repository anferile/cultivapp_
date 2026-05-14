-- SQLite migration (compatible con PostgreSQL schema original)

CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "contact" TEXT,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE TABLE "crops" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "sowing_date" DATETIME NOT NULL,
    "expected_yield" REAL,
    "area" REAL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "is_archived" INTEGER NOT NULL DEFAULT 0,
    "archive_reason" TEXT,
    "archived_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "crops_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "crops_user_id_idx" ON "crops"("user_id");
CREATE INDEX "crops_status_idx" ON "crops"("status");

CREATE TABLE "agricultural_activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "crop_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "description" TEXT NOT NULL,
    "cost" REAL NOT NULL DEFAULT 0,
    "quantity" REAL,
    "unit" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "agricultural_activities_crop_id_fkey" FOREIGN KEY ("crop_id") REFERENCES "crops" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "agricultural_activities_crop_id_idx" ON "agricultural_activities"("crop_id");
CREATE INDEX "agricultural_activities_type_idx" ON "agricultural_activities"("type");
CREATE INDEX "agricultural_activities_date_idx" ON "agricultural_activities"("date");

CREATE TABLE "expenses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "crop_id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "category" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "expenses_crop_id_fkey" FOREIGN KEY ("crop_id") REFERENCES "crops" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "expenses_crop_id_idx" ON "expenses"("crop_id");
CREATE INDEX "expenses_category_idx" ON "expenses"("category");
CREATE INDEX "expenses_date_idx" ON "expenses"("date");

CREATE TABLE "supplies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "quantity" REAL NOT NULL DEFAULT 0,
    "unit_cost" REAL NOT NULL DEFAULT 0,
    "supplier" TEXT,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "supplies_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "supplies_user_id_idx" ON "supplies"("user_id");
