import { sqliteTable, text, integer, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

export const colleges = sqliteTable(
  'colleges',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    normalizedName: text('normalized_name').notNull(),
    city: text('city').notNull(),
    state: text('state').notNull(),
    isVerified: integer('is_verified', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('colleges_normalized_name_idx').on(table.normalizedName),
  ]
);

export const players = sqliteTable(
  'players',
  {
    id: text('id').primaryKey(),
    playerCode: text('player_code').notNull(),
    fullName: text('full_name').notNull(),
    nickname: text('nickname').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    passwordHash: text('password_hash').notNull(),
    collegeId: text('college_id')
      .notNull()
      .references(() => colleges.id),
    degree: text('degree').notNull(),
    graduationYear: integer('graduation_year').notNull(),
    verificationStatus: text('verification_status').notNull().default('pending'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('players_email_idx').on(table.email),
    uniqueIndex('players_code_idx').on(table.playerCode),
    index('players_college_idx').on(table.collegeId),
  ]
);

export const gameSessions = sqliteTable(
  'game_sessions',
  {
    id: text('id').primaryKey(),
    playerId: text('player_id')
      .notNull()
      .references(() => players.id),
    status: text('status').notNull().default('in_progress'),
    currentLevel: integer('current_level').notNull().default(1),
    questionOrderJson: text('question_order_json').notNull(),
    startedAt: text('started_at').notNull(),
    completedAt: text('completed_at'),
    durationSeconds: integer('duration_seconds').notNull().default(0),
  },
  (table) => [
    uniqueIndex('game_sessions_player_unique_idx').on(table.playerId),
    index('game_sessions_status_idx').on(table.status),
  ]
);

export const questions = sqliteTable(
  'questions',
  {
    id: text('id').primaryKey(),
    level: integer('level').notNull(),
    type: text('type').notNull(),
    prompt: text('prompt').notNull(),
    scenarioContext: text('scenario_context'),
    optionsJson: text('options_json').notNull(),
    timeLimitSeconds: integer('time_limit_seconds'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    orderIndex: integer('order_index').notNull().default(0),
    createdAt: text('created_at').notNull(),
  },
  (table) => [index('questions_level_active_idx').on(table.level, table.isActive)]
);

export const answers = sqliteTable(
  'answers',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => gameSessions.id),
    questionId: text('question_id')
      .notNull()
      .references(() => questions.id),
    selectedOptionId: text('selected_option_id'),
    responsePayloadJson: text('response_payload_json'),
    questionServedAt: text('question_served_at').notNull(),
    answeredAt: text('answered_at'),
    isWithinTimeLimit: integer('is_within_time_limit', { mode: 'boolean' }).notNull().default(true),
    pointsAwarded: integer('points_awarded').notNull().default(0),
  },
  (table) => [
    uniqueIndex('answers_session_question_idx').on(table.sessionId, table.questionId),
    index('answers_session_idx').on(table.sessionId),
  ]
);

export const scores = sqliteTable(
  'scores',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => gameSessions.id),
    playerId: text('player_id')
      .notNull()
      .references(() => players.id),
    collegeId: text('college_id')
      .notNull()
      .references(() => colleges.id),
    level1Score: integer('level1_score').notNull().default(0),
    level2Score: integer('level2_score').notNull().default(0),
    level3Score: integer('level3_score').notNull().default(0),
    level4Score: integer('level4_score').notNull().default(0),
    level5Score: integer('level5_score').notNull().default(0),
    totalScore: integer('total_score').notNull().default(0),
    durationSeconds: integer('duration_seconds').notNull().default(0),
    isEligible: integer('is_eligible', { mode: 'boolean' }).notNull().default(true),
    calculatedAt: text('calculated_at').notNull(),
  },
  (table) => [
    uniqueIndex('scores_session_idx').on(table.sessionId),
    uniqueIndex('scores_player_idx').on(table.playerId),
    index('scores_leaderboard_idx').on(table.isEligible, table.totalScore, table.durationSeconds),
    index('scores_college_rank_idx').on(table.collegeId, table.isEligible, table.totalScore),
  ]
);

export const futureProfiles = sqliteTable(
  'future_profiles',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => gameSessions.id),
    playerId: text('player_id')
      .notNull()
      .references(() => players.id),
    archetypeTitle: text('archetype_title').notNull(),
    archetypeCode: text('archetype_code').notNull(),
    summary: text('summary').notNull(),
    traitsJson: text('traits_json').notNull(),
    recommendedTracksJson: text('recommended_tracks_json').notNull(),
    higherEdPlan: text('higher_ed_plan'),
    studyDestination: text('study_destination'),
    dreamIndiaUniversity: text('dream_india_university'),
    dreamAbroadCountry: text('dream_abroad_country'),
    dreamAbroadUniversity: text('dream_abroad_university'),
    certificateCode: text('certificate_code').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('future_profiles_player_idx').on(table.playerId),
    uniqueIndex('future_profiles_cert_code_idx').on(table.certificateCode),
  ]
);

export const partners = sqliteTable('partners', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  regionScope: text('region_scope').notNull(),
  intendedContactMethod: text('intended_contact_method').notNull(),
  privacySummary: text('privacy_summary').notNull(),
  websiteUrl: text('website_url'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull(),
});

export const consents = sqliteTable(
  'consents',
  {
    id: text('id').primaryKey(),
    playerId: text('player_id')
      .notNull()
      .references(() => players.id),
    interestScope: text('interest_scope').notNull(),
    partnerId: text('partner_id').references(() => partners.id),
    intendedContactMethodShown: text('intended_contact_method_shown').notNull(),
    permittedFieldsJson: text('permitted_fields_json').notNull(),
    consentGiven: integer('consent_given', { mode: 'boolean' }).notNull().default(false),
    consentedAt: text('consented_at').notNull(),
    withdrawnAt: text('withdrawn_at'),
  },
  (table) => [
    index('consents_player_idx').on(table.playerId),
    index('consents_given_idx').on(table.consentGiven),
  ]
);

export const referrals = sqliteTable(
  'referrals',
  {
    id: text('id').primaryKey(),
    consentId: text('consent_id')
      .notNull()
      .references(() => consents.id),
    playerId: text('player_id')
      .notNull()
      .references(() => players.id),
    partnerId: text('partner_id')
      .notNull()
      .references(() => partners.id),
    status: text('status').notNull().default('pending'),
    notes: text('notes'),
    updatedByAdminId: text('updated_by_admin_id'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('referrals_consent_partner_idx').on(table.consentId, table.partnerId),
    index('referrals_partner_status_idx').on(table.partnerId, table.status),
  ]
);

export const prizes = sqliteTable('prizes', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  tier: text('tier').notNull(),
  rewardDescription: text('reward_description').notNull(),
  winnerPlayerId: text('winner_player_id').references(() => players.id),
  winnerCollegeId: text('winner_college_id').references(() => colleges.id),
  verificationStatus: text('verification_status').notNull().default('pending'),
  verifiedByAdminId: text('verified_by_admin_id'),
  notes: text('notes'),
  updatedAt: text('updated_at').notNull(),
});

export const adminUsers = sqliteTable(
  'admin_users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    lastLoginAt: text('last_login_at'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [uniqueIndex('admin_users_email_idx').on(table.email)]
);
