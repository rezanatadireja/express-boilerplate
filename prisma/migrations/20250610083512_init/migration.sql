-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "username" VARCHAR(99) NOT NULL,
    "email" VARCHAR(99) NOT NULL,
    "password" VARCHAR(100),
    "refreshToken" TEXT,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "countLogin" SMALLINT NOT NULL DEFAULT 0,
    "lastLogin" TIMESTAMP(3),
    "logDate" TIMESTAMP(3),
    "deviceId" TEXT,
    "isBanned" SMALLINT NOT NULL DEFAULT 0,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "emailVerificationExpires" TIMESTAMP(3),
    "emailVerificationToken" VARCHAR(100),
    "passwordResetExpires" TIMESTAMP(3),
    "passwordResetToken" VARCHAR(100),
    "emailVerified" TIMESTAMP(3),

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role" (
    "id" UUID NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "guardWeb" VARCHAR(50) NOT NULL,

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permission" (
    "id" UUID NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "guardWeb" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "userId" UUID NOT NULL,
    "roleId" UUID NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("userId","roleId")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "roleId" UUID NOT NULL,
    "permissionId" UUID NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("roleId","permissionId")
);

-- CreateTable
CREATE TABLE "standard_references" (
    "id" UUID NOT NULL,
    "code" VARCHAR(99) NOT NULL,
    "name" VARCHAR(99) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "description" VARCHAR(100),
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "standard_references_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "standard_reference_details" (
    "id" UUID NOT NULL,
    "standard_reference_id" UUID NOT NULL,
    "code" VARCHAR(99),
    "value1" VARCHAR(99),
    "value2" VARCHAR(99),
    "status" SMALLINT NOT NULL DEFAULT 1,
    "description" VARCHAR(100),
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "standard_reference_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menus" (
    "id" UUID NOT NULL,
    "parent_id" UUID,
    "name" VARCHAR(99),
    "url" VARCHAR(99),
    "component" VARCHAR(99),
    "categories" VARCHAR(99),
    "icon" VARCHAR(99),
    "order" SMALLINT,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "function" VARCHAR(99),
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "menus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "positions" (
    "id" UUID NOT NULL,
    "code" VARCHAR(99),
    "sr_position_category_id" UUID NOT NULL,
    "sr_position_type_id" UUID NOT NULL,
    "sr_employee_class_id" UUID,
    "name" VARCHAR(99) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "description" VARCHAR(100),
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_types" (
    "id" UUID NOT NULL,
    "sr_document_category_id" UUID NOT NULL,
    "name" VARCHAR(99) NOT NULL,
    "description" VARCHAR(100),
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" UUID NOT NULL,
    "parent_id" UUID,
    "code" VARCHAR(99) NOT NULL,
    "external_code" VARCHAR(99),
    "name" VARCHAR(99) NOT NULL,
    "external_name" VARCHAR(99),
    "short_name" VARCHAR(99),
    "is_parent" SMALLINT NOT NULL DEFAULT 0,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "sr_department_type_id" UUID NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "provinces" (
    "id" UUID NOT NULL,
    "code" VARCHAR(99) NOT NULL,
    "name" VARCHAR(99) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provinces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cities" (
    "id" UUID NOT NULL,
    "province_id" UUID NOT NULL,
    "code" VARCHAR(99) NOT NULL,
    "name" VARCHAR(99) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "districts" (
    "id" UUID NOT NULL,
    "city_id" UUID NOT NULL,
    "code" VARCHAR(99) NOT NULL,
    "name" VARCHAR(99) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "districts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "villages" (
    "id" UUID NOT NULL,
    "district_id" UUID NOT NULL,
    "code" VARCHAR(99) NOT NULL,
    "name" VARCHAR(99) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "villages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidates" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "sr_gender_id" UUID,
    "sr_marital_status_id" UUID,
    "sr_religion_id" UUID,
    "registered_number" VARCHAR(99) NOT NULL,
    "join_date" DATE NOT NULL,
    "identity_number" VARCHAR(16) NOT NULL,
    "front_title" VARCHAR(10),
    "about_me" TEXT,
    "first_name" VARCHAR(99) NOT NULL,
    "middle_name" VARCHAR(99),
    "last_name" VARCHAR(99),
    "nick_name" VARCHAR(10),
    "back_title" VARCHAR(10),
    "date_of_birth" DATE,
    "birth_place" VARCHAR(99),
    "email" VARCHAR(50) NOT NULL,
    "mobile_phone_number" VARCHAR(15),
    "phone_number" VARCHAR(15),
    "path_image" TEXT,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_addresses" (
    "id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "street_name" VARCHAR(255) NOT NULL,
    "province_id" UUID NOT NULL,
    "city_id" UUID NOT NULL,
    "district_id" UUID NOT NULL,
    "village_id" UUID NOT NULL,
    "zip_code" VARCHAR(10) NOT NULL,
    "domicile_street_name" VARCHAR(255) NOT NULL,
    "domicile_province_id" UUID NOT NULL,
    "domicile_city_id" UUID NOT NULL,
    "domicile_district_id" UUID NOT NULL,
    "domicile_village_id" UUID NOT NULL,
    "domicile_zip_code" VARCHAR(10) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidate_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_educational_backgrounds" (
    "id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "sr_educational_level_id" UUID NOT NULL,
    "institution_name" VARCHAR(255) NOT NULL,
    "accreditation" VARCHAR(5),
    "major_name" VARCHAR(255) NOT NULL,
    "graduation_year" VARCHAR(10) NOT NULL,
    "document_number" VARCHAR(100) NOT NULL,
    "document_date_issued" DATE NOT NULL,
    "gpa" DECIMAL(4,2) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidate_educational_backgrounds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_work_experiences" (
    "id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "company_name" VARCHAR(255) NOT NULL,
    "position" VARCHAR(255) NOT NULL,
    "job_description" TEXT,
    "sr_company_field_id" UUID NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "document_number" VARCHAR(100) NOT NULL,
    "document_date_issued" DATE NOT NULL,
    "sign_by" VARCHAR(100) NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID NOT NULL,
    "updated_by" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "candidate_work_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_organizational_experiences" (
    "id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "organization_name" VARCHAR(255) NOT NULL,
    "position" VARCHAR(255) NOT NULL,
    "job_description" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID NOT NULL,
    "updated_by" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "candidate_organizational_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_skills" (
    "id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "sr_skill_type_id" UUID NOT NULL,
    "is_certified" SMALLINT NOT NULL DEFAULT 1,
    "path" TEXT,
    "institutions" VARCHAR(191) NOT NULL,
    "grade" VARCHAR(191) NOT NULL,
    "date_issued" DATE NOT NULL,
    "date_valid_until" DATE NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID NOT NULL,
    "updated_by" UUID NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "candidate_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faqs" (
    "id" UUID NOT NULL,
    "index_number" INTEGER NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "section_contents" (
    "id" UUID NOT NULL,
    "sr_site_configuration_code_id" UUID NOT NULL,
    "is_visible" SMALLINT NOT NULL DEFAULT 1,
    "title" VARCHAR(191) NOT NULL,
    "sub_title_1" TEXT NOT NULL,
    "sub_title_2" TEXT NOT NULL,
    "sub_title_3" TEXT NOT NULL,
    "sub_title_4" TEXT NOT NULL,
    "content_text" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "section_contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "section_content_items" (
    "id" UUID NOT NULL,
    "section_content_id" UUID NOT NULL,
    "is_visible" SMALLINT NOT NULL DEFAULT 1,
    "title" VARCHAR(191) NOT NULL,
    "content_text" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "createdBy" UUID,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "section_content_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_vacancy_educational_qualifications" (
    "id" UUID NOT NULL,
    "sr_educational_level_id" UUID NOT NULL,
    "min_gpa" VARCHAR(191) NOT NULL DEFAULT '0',
    "description" TEXT,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_vacancy_educational_qualifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_vacancies" (
    "id" UUID NOT NULL,
    "position" VARCHAR(191) NOT NULL,
    "fiscal" VARCHAR(191) NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "department_id" UUID NOT NULL,
    "qualification" TEXT NOT NULL,
    "job_description" TEXT NOT NULL,
    "sr_recruitment_employee_status_id" UUID NOT NULL,
    "sr_recruitment_process_status_id" UUID NOT NULL,
    "salary_start_from" DECIMAL(11,2) NOT NULL DEFAULT 0,
    "salary_start_to" DECIMAL(11,2) NOT NULL DEFAULT 0,
    "quota" INTEGER NOT NULL DEFAULT 0,
    "path" TEXT,
    "is_closed" SMALLINT NOT NULL DEFAULT 0,
    "is_experience_requirement" SMALLINT NOT NULL DEFAULT 0,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_vacancies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_vacancy_document_qualifications" (
    "id" UUID NOT NULL,
    "document_type_id" UUID NOT NULL,
    "description" TEXT,
    "is_mandatory" SMALLINT NOT NULL DEFAULT 1,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_vacancy_document_qualifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_vacancy_document_informations" (
    "id" UUID NOT NULL,
    "name" VARCHAR(220) NOT NULL,
    "path" TEXT,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_vacancy_document_informations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_applications" (
    "id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "job_vacancy_id" UUID NOT NULL,
    "submited_date" DATE NOT NULL,
    "periode" VARCHAR(12) NOT NULL,
    "year" VARCHAR(12) NOT NULL,
    "sr_job_application_status_id" UUID NOT NULL,
    "notes" TEXT,
    "verification_date" DATE,
    "verified_by" UUID,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_application_appeals" (
    "id" UUID NOT NULL,
    "job_application_id" UUID NOT NULL,
    "appeal_description" TEXT NOT NULL,
    "appeal_response" TEXT NOT NULL,
    "submitted_date" DATE NOT NULL,
    "verified_date" DATE,
    "verified_by" UUID,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_application_appeals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_application_documents" (
    "id" UUID NOT NULL,
    "sr_document_type_id" UUID NOT NULL,
    "path" TEXT NOT NULL,
    "submitted_date" DATE NOT NULL,
    "verification_note" TEXT NOT NULL,
    "verified_by" UUID,
    "verified_date" DATE,
    "status" SMALLINT NOT NULL DEFAULT 1,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_application_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jobs" (
    "id" UUID NOT NULL,
    "queue" VARCHAR(100) NOT NULL,
    "payload" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "reserved_at" TIMESTAMP(3),
    "available_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "failed_jobs" (
    "id" UUID NOT NULL,
    "queue" VARCHAR(100) NOT NULL,
    "payload" TEXT NOT NULL,
    "exception" TEXT NOT NULL,
    "failed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "failed_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "push_subscriptions" (
    "id" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh_key" TEXT NOT NULL,
    "auth_key" TEXT NOT NULL,
    "user_agent" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_used" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "body" TEXT NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "icon" VARCHAR(255),
    "badge" VARCHAR(255),
    "data" JSONB,
    "actions" JSONB,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "is_sent" BOOLEAN NOT NULL DEFAULT false,
    "sent_at" TIMESTAMP(3),
    "delivery_status" VARCHAR(50),
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logs" (
    "id" TEXT NOT NULL,
    "user_id" UUID,
    "url" VARCHAR(255),
    "model" VARCHAR(100),
    "action" VARCHAR(100),
    "details" TEXT,
    "type" VARCHAR(50),
    "activity" VARCHAR(100),
    "visitor" VARCHAR(100),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "role_name_key" ON "role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "permission_name_key" ON "permission"("name");

-- CreateIndex
CREATE INDEX "user_roles_userId_idx" ON "user_roles"("userId");

-- CreateIndex
CREATE INDEX "user_roles_roleId_idx" ON "user_roles"("roleId");

-- CreateIndex
CREATE INDEX "role_permissions_roleId_idx" ON "role_permissions"("roleId");

-- CreateIndex
CREATE INDEX "role_permissions_permissionId_idx" ON "role_permissions"("permissionId");

-- CreateIndex
CREATE INDEX "standard_reference_details_standard_reference_id_idx" ON "standard_reference_details"("standard_reference_id");

-- CreateIndex
CREATE INDEX "menus_parent_id_idx" ON "menus"("parent_id");

-- CreateIndex
CREATE INDEX "positions_sr_position_category_id_idx" ON "positions"("sr_position_category_id");

-- CreateIndex
CREATE INDEX "positions_sr_position_type_id_idx" ON "positions"("sr_position_type_id");

-- CreateIndex
CREATE INDEX "positions_sr_employee_class_id_idx" ON "positions"("sr_employee_class_id");

-- CreateIndex
CREATE INDEX "document_types_sr_document_category_id_idx" ON "document_types"("sr_document_category_id");

-- CreateIndex
CREATE INDEX "departments_sr_department_type_id_idx" ON "departments"("sr_department_type_id");

-- CreateIndex
CREATE INDEX "departments_parent_id_idx" ON "departments"("parent_id");

-- CreateIndex
CREATE INDEX "cities_province_id_idx" ON "cities"("province_id");

-- CreateIndex
CREATE INDEX "districts_city_id_idx" ON "districts"("city_id");

-- CreateIndex
CREATE INDEX "villages_district_id_idx" ON "villages"("district_id");

-- CreateIndex
CREATE UNIQUE INDEX "candidates_user_id_key" ON "candidates"("user_id");

-- CreateIndex
CREATE INDEX "candidates_user_id_idx" ON "candidates"("user_id");

-- CreateIndex
CREATE INDEX "candidates_sr_gender_id_idx" ON "candidates"("sr_gender_id");

-- CreateIndex
CREATE INDEX "candidates_sr_marital_status_id_idx" ON "candidates"("sr_marital_status_id");

-- CreateIndex
CREATE INDEX "candidates_sr_religion_id_idx" ON "candidates"("sr_religion_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_candidate_id_idx" ON "candidate_addresses"("candidate_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_province_id_idx" ON "candidate_addresses"("province_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_city_id_idx" ON "candidate_addresses"("city_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_district_id_idx" ON "candidate_addresses"("district_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_village_id_idx" ON "candidate_addresses"("village_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_domicile_province_id_idx" ON "candidate_addresses"("domicile_province_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_domicile_city_id_idx" ON "candidate_addresses"("domicile_city_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_domicile_district_id_idx" ON "candidate_addresses"("domicile_district_id");

-- CreateIndex
CREATE INDEX "candidate_addresses_domicile_village_id_idx" ON "candidate_addresses"("domicile_village_id");

-- CreateIndex
CREATE INDEX "candidate_educational_backgrounds_candidate_id_idx" ON "candidate_educational_backgrounds"("candidate_id");

-- CreateIndex
CREATE INDEX "candidate_educational_backgrounds_sr_educational_level_id_idx" ON "candidate_educational_backgrounds"("sr_educational_level_id");

-- CreateIndex
CREATE INDEX "candidate_work_experiences_candidate_id_idx" ON "candidate_work_experiences"("candidate_id");

-- CreateIndex
CREATE INDEX "candidate_work_experiences_sr_company_field_id_idx" ON "candidate_work_experiences"("sr_company_field_id");

-- CreateIndex
CREATE INDEX "candidate_organizational_experiences_candidate_id_idx" ON "candidate_organizational_experiences"("candidate_id");

-- CreateIndex
CREATE INDEX "candidate_skills_candidate_id_idx" ON "candidate_skills"("candidate_id");

-- CreateIndex
CREATE INDEX "candidate_skills_sr_skill_type_id_idx" ON "candidate_skills"("sr_skill_type_id");

-- CreateIndex
CREATE INDEX "section_contents_sr_site_configuration_code_id_idx" ON "section_contents"("sr_site_configuration_code_id");

-- CreateIndex
CREATE INDEX "section_content_items_section_content_id_idx" ON "section_content_items"("section_content_id");

-- CreateIndex
CREATE INDEX "job_vacancy_educational_qualifications_sr_educational_level_idx" ON "job_vacancy_educational_qualifications"("sr_educational_level_id");

-- CreateIndex
CREATE INDEX "job_vacancies_department_id_idx" ON "job_vacancies"("department_id");

-- CreateIndex
CREATE INDEX "job_vacancies_sr_recruitment_employee_status_id_idx" ON "job_vacancies"("sr_recruitment_employee_status_id");

-- CreateIndex
CREATE INDEX "job_vacancies_sr_recruitment_process_status_id_idx" ON "job_vacancies"("sr_recruitment_process_status_id");

-- CreateIndex
CREATE INDEX "job_vacancy_document_qualifications_document_type_id_idx" ON "job_vacancy_document_qualifications"("document_type_id");

-- CreateIndex
CREATE INDEX "job_applications_candidate_id_idx" ON "job_applications"("candidate_id");

-- CreateIndex
CREATE INDEX "job_applications_job_vacancy_id_idx" ON "job_applications"("job_vacancy_id");

-- CreateIndex
CREATE INDEX "job_applications_sr_job_application_status_id_idx" ON "job_applications"("sr_job_application_status_id");

-- CreateIndex
CREATE INDEX "job_application_appeals_job_application_id_idx" ON "job_application_appeals"("job_application_id");

-- CreateIndex
CREATE INDEX "job_application_documents_sr_document_type_id_idx" ON "job_application_documents"("sr_document_type_id");

-- CreateIndex
CREATE INDEX "jobs_queue_idx" ON "jobs"("queue");

-- CreateIndex
CREATE INDEX "jobs_available_at_idx" ON "jobs"("available_at");

-- CreateIndex
CREATE INDEX "jobs_reserved_at_idx" ON "jobs"("reserved_at");

-- CreateIndex
CREATE INDEX "failed_jobs_queue_idx" ON "failed_jobs"("queue");

-- CreateIndex
CREATE INDEX "failed_jobs_failed_at_idx" ON "failed_jobs"("failed_at");

-- CreateIndex
CREATE UNIQUE INDEX "push_subscriptions_user_id_endpoint_key" ON "push_subscriptions"("user_id", "endpoint");

-- CreateIndex
CREATE INDEX "notifications_user_id_idx" ON "notifications"("user_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_is_read_idx" ON "notifications"("user_id", "is_read");

-- CreateIndex
CREATE INDEX "notifications_user_id_type_idx" ON "notifications"("user_id", "type");

-- CreateIndex
CREATE INDEX "notifications_created_at_idx" ON "notifications"("created_at");

-- CreateIndex
CREATE INDEX "logs_user_id_idx" ON "logs"("user_id");

-- CreateIndex
CREATE INDEX "logs_created_at_idx" ON "logs"("created_at");

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "standard_reference_details" ADD CONSTRAINT "standard_reference_details_standard_reference_id_fkey" FOREIGN KEY ("standard_reference_id") REFERENCES "standard_references"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "menus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_sr_employee_class_id_fkey" FOREIGN KEY ("sr_employee_class_id") REFERENCES "standard_reference_details"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_sr_position_category_id_fkey" FOREIGN KEY ("sr_position_category_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_sr_position_type_id_fkey" FOREIGN KEY ("sr_position_type_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_types" ADD CONSTRAINT "document_types_sr_document_category_id_fkey" FOREIGN KEY ("sr_document_category_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_sr_department_type_id_fkey" FOREIGN KEY ("sr_department_type_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "districts" ADD CONSTRAINT "districts_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "villages" ADD CONSTRAINT "villages_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_sr_gender_id_fkey" FOREIGN KEY ("sr_gender_id") REFERENCES "standard_reference_details"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_sr_marital_status_id_fkey" FOREIGN KEY ("sr_marital_status_id") REFERENCES "standard_reference_details"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_sr_religion_id_fkey" FOREIGN KEY ("sr_religion_id") REFERENCES "standard_reference_details"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_domicile_city_id_fkey" FOREIGN KEY ("domicile_city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_domicile_district_id_fkey" FOREIGN KEY ("domicile_district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_domicile_province_id_fkey" FOREIGN KEY ("domicile_province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_domicile_village_id_fkey" FOREIGN KEY ("domicile_village_id") REFERENCES "villages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_addresses" ADD CONSTRAINT "candidate_addresses_village_id_fkey" FOREIGN KEY ("village_id") REFERENCES "villages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_educational_backgrounds" ADD CONSTRAINT "candidate_educational_backgrounds_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_educational_backgrounds" ADD CONSTRAINT "candidate_educational_backgrounds_sr_educational_level_id_fkey" FOREIGN KEY ("sr_educational_level_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_work_experiences" ADD CONSTRAINT "candidate_work_experiences_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_work_experiences" ADD CONSTRAINT "candidate_work_experiences_sr_company_field_id_fkey" FOREIGN KEY ("sr_company_field_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_organizational_experiences" ADD CONSTRAINT "candidate_organizational_experiences_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_skills" ADD CONSTRAINT "candidate_skills_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_skills" ADD CONSTRAINT "candidate_skills_sr_skill_type_id_fkey" FOREIGN KEY ("sr_skill_type_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_contents" ADD CONSTRAINT "section_contents_sr_site_configuration_code_id_fkey" FOREIGN KEY ("sr_site_configuration_code_id") REFERENCES "standard_reference_details"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_content_items" ADD CONSTRAINT "section_content_items_section_content_id_fkey" FOREIGN KEY ("section_content_id") REFERENCES "section_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vacancy_educational_qualifications" ADD CONSTRAINT "job_vacancy_educational_qualifications_sr_educational_leve_fkey" FOREIGN KEY ("sr_educational_level_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vacancies" ADD CONSTRAINT "job_vacancies_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vacancies" ADD CONSTRAINT "job_vacancies_sr_recruitment_employee_status_id_fkey" FOREIGN KEY ("sr_recruitment_employee_status_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vacancies" ADD CONSTRAINT "job_vacancies_sr_recruitment_process_status_id_fkey" FOREIGN KEY ("sr_recruitment_process_status_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vacancy_document_qualifications" ADD CONSTRAINT "job_vacancy_document_qualifications_document_type_id_fkey" FOREIGN KEY ("document_type_id") REFERENCES "document_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_job_vacancy_id_fkey" FOREIGN KEY ("job_vacancy_id") REFERENCES "job_vacancies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_sr_job_application_status_id_fkey" FOREIGN KEY ("sr_job_application_status_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_application_appeals" ADD CONSTRAINT "job_application_appeals_job_application_id_fkey" FOREIGN KEY ("job_application_id") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_application_documents" ADD CONSTRAINT "job_application_documents_sr_document_type_id_fkey" FOREIGN KEY ("sr_document_type_id") REFERENCES "standard_reference_details"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logs" ADD CONSTRAINT "logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
