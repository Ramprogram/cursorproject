CREATE TABLE roles (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(100) NOT NULL,
  description NVARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
  id VARCHAR(36) PRIMARY KEY,
  module_key NVARCHAR(100) NOT NULL,
  action_key NVARCHAR(100) NOT NULL,
  title NVARCHAR(150) NOT NULL
);

CREATE TABLE role_permissions (
  id VARCHAR(36) PRIMARY KEY,
  role_id VARCHAR(36) NOT NULL,
  permission_id VARCHAR(36) NOT NULL
);

CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  role_id VARCHAR(36),
  organization_id VARCHAR(36),
  full_name NVARCHAR(150) NOT NULL,
  username NVARCHAR(100) NOT NULL UNIQUE,
  email NVARCHAR(150),
  mobile NVARCHAR(30),
  password_hash NVARCHAR(255),
  status NVARCHAR(50) NOT NULL,
  mfa_enabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organizations (
  id VARCHAR(36) PRIMARY KEY,
  organization_type NVARCHAR(50) NOT NULL,
  title NVARCHAR(200) NOT NULL,
  representative_name NVARCHAR(150),
  phone NVARCHAR(30),
  email NVARCHAR(150),
  status NVARCHAR(50) NOT NULL,
  active_contract_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_activity_logs (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  action_title NVARCHAR(200) NOT NULL,
  action_details NVARCHAR(1000),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contracts (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  contract_type NVARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  amount DECIMAL(18,2) NOT NULL,
  status NVARCHAR(50) NOT NULL,
  payment_status NVARCHAR(50),
  allocated_space NVARCHAR(150),
  special_terms NVARCHAR(2000),
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contract_documents (
  id VARCHAR(36) PRIMARY KEY,
  contract_id VARCHAR(36) NOT NULL,
  file_name NVARCHAR(255) NOT NULL,
  file_path NVARCHAR(500) NOT NULL,
  mime_type NVARCHAR(100),
  uploaded_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE debts (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  contract_id VARCHAR(36),
  title NVARCHAR(150) NOT NULL,
  description NVARCHAR(2000),
  total_amount DECIMAL(18,2) NOT NULL,
  issued_at DATE NOT NULL,
  status NVARCHAR(50) NOT NULL,
  creation_method NVARCHAR(50) NOT NULL,
  installment_allowed BOOLEAN DEFAULT FALSE,
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payment_plans (
  id VARCHAR(36) PRIMARY KEY,
  debt_id VARCHAR(36) NOT NULL,
  payment_method NVARCHAR(50) NOT NULL,
  reminder_before_days INT DEFAULT 0,
  reminder_after_days INT DEFAULT 0,
  reminder_repeat_limit INT DEFAULT 0,
  status NVARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE installments (
  id VARCHAR(36) PRIMARY KEY,
  payment_plan_id VARCHAR(36) NOT NULL,
  amount DECIMAL(18,2) NOT NULL,
  due_date DATE NOT NULL,
  status NVARCHAR(50) NOT NULL
);

CREATE TABLE payments (
  id VARCHAR(36) PRIMARY KEY,
  debt_id VARCHAR(36) NOT NULL,
  installment_id VARCHAR(36),
  organization_id VARCHAR(36) NOT NULL,
  amount DECIMAL(18,2) NOT NULL,
  paid_at DATE NOT NULL,
  payment_method NVARCHAR(50) NOT NULL,
  tracking_code NVARCHAR(100),
  receipt_file_path NVARCHAR(500),
  status NVARCHAR(50) NOT NULL,
  reject_reason NVARCHAR(1000),
  approved_by VARCHAR(36),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notification_templates (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  usage_type NVARCHAR(100) NOT NULL,
  body_template NVARCHAR(4000) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id VARCHAR(36) PRIMARY KEY,
  recipient_user_id VARCHAR(36),
  recipient_organization_id VARCHAR(36),
  subject NVARCHAR(200) NOT NULL,
  body NVARCHAR(4000) NOT NULL,
  channel NVARCHAR(50) NOT NULL,
  delivery_status NVARCHAR(50) NOT NULL,
  error_reason NVARCHAR(1000),
  scheduled_at TIMESTAMP,
  sent_at TIMESTAMP,
  related_entity_type NVARCHAR(100),
  related_entity_id VARCHAR(36)
);

CREATE TABLE scoring_criteria (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  description NVARCHAR(2000),
  axis NVARCHAR(100) NOT NULL,
  data_type NVARCHAR(50) NOT NULL,
  weight DECIMAL(5,2) NOT NULL,
  min_value DECIMAL(18,2),
  max_value DECIMAL(18,2),
  score_rule_type NVARCHAR(50) NOT NULL,
  requires_document BOOLEAN DEFAULT FALSE,
  status NVARCHAR(50) NOT NULL,
  version_no INT NOT NULL,
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evaluation_periods (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status NVARCHAR(50) NOT NULL,
  criteria_version_no INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organization_submissions (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  evaluation_period_id VARCHAR(36) NOT NULL,
  criterion_id VARCHAR(36) NOT NULL,
  submitted_value NVARCHAR(2000),
  review_status NVARCHAR(50) NOT NULL,
  manager_comment NVARCHAR(2000),
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE submission_documents (
  id VARCHAR(36) PRIMARY KEY,
  submission_id VARCHAR(36) NOT NULL,
  file_name NVARCHAR(255) NOT NULL,
  file_path NVARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE score_results (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  evaluation_period_id VARCHAR(36) NOT NULL,
  total_score DECIMAL(10,2) NOT NULL,
  axis_scores_json NVARCHAR(4000),
  status NVARCHAR(50) NOT NULL,
  criteria_version_no INT NOT NULL,
  calculated_by VARCHAR(36),
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rankings (
  id VARCHAR(36) PRIMARY KEY,
  evaluation_period_id VARCHAR(36) NOT NULL,
  ranking_type NVARCHAR(50) NOT NULL,
  status NVARCHAR(50) NOT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ranking_items (
  id VARCHAR(36) PRIMARY KEY,
  ranking_id VARCHAR(36) NOT NULL,
  organization_id VARCHAR(36) NOT NULL,
  score DECIMAL(10,2) NOT NULL,
  rank_no INT NOT NULL
);

CREATE TABLE archived_period_snapshots (
  id VARCHAR(36) PRIMARY KEY,
  evaluation_period_id VARCHAR(36) NOT NULL,
  organization_id VARCHAR(36) NOT NULL,
  snapshot_json NVARCHAR(8000) NOT NULL,
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE review_requests (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  evaluation_period_id VARCHAR(36) NOT NULL,
  subject NVARCHAR(200) NOT NULL,
  description NVARCHAR(2000) NOT NULL,
  status NVARCHAR(50) NOT NULL,
  response_text NVARCHAR(2000),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(200) NOT NULL,
  description NVARCHAR(4000),
  event_type NVARCHAR(100) NOT NULL,
  start_at TIMESTAMP NOT NULL,
  end_at TIMESTAMP NOT NULL,
  location_type NVARCHAR(50) NOT NULL,
  location_text NVARCHAR(300),
  online_link NVARCHAR(500),
  total_capacity INT NOT NULL,
  registration_policy NVARCHAR(50) NOT NULL,
  status NVARCHAR(50) NOT NULL,
  registration_start_at TIMESTAMP,
  registration_end_at TIMESTAMP,
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_registrations (
  id VARCHAR(36) PRIMARY KEY,
  event_id VARCHAR(36) NOT NULL,
  organization_id VARCHAR(36) NOT NULL,
  attendee_count INT DEFAULT 1,
  attendee_names NVARCHAR(2000),
  status NVARCHAR(50) NOT NULL,
  reject_reason NVARCHAR(1000),
  approved_by VARCHAR(36),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_attendance (
  id VARCHAR(36) PRIMARY KEY,
  event_registration_id VARCHAR(36) NOT NULL,
  attendance_status NVARCHAR(50) NOT NULL,
  register_method NVARCHAR(50) NOT NULL,
  registered_by VARCHAR(36),
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE financial_categories (
  id VARCHAR(36) PRIMARY KEY,
  category_type NVARCHAR(50) NOT NULL,
  title NVARCHAR(150) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE cost_centers (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE financial_documents (
  id VARCHAR(36) PRIMARY KEY,
  document_type NVARCHAR(100) NOT NULL,
  document_number NVARCHAR(100),
  document_date DATE,
  file_path NVARCHAR(500),
  description NVARCHAR(2000)
);

CREATE TABLE fiscal_periods (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status NVARCHAR(50) NOT NULL,
  closed_at TIMESTAMP,
  closed_by VARCHAR(36)
);

CREATE TABLE financial_records (
  id VARCHAR(36) PRIMARY KEY,
  fiscal_period_id VARCHAR(36),
  record_type NVARCHAR(50) NOT NULL,
  registered_at DATE NOT NULL,
  occurred_at DATE NOT NULL,
  amount DECIMAL(18,2) NOT NULL,
  category_id VARCHAR(36) NOT NULL,
  cost_center_id VARCHAR(36),
  contract_id VARCHAR(36),
  payment_id VARCHAR(36),
  event_id VARCHAR(36),
  organization_id VARCHAR(36),
  payment_method NVARCHAR(50),
  status NVARCHAR(50) NOT NULL,
  internal_note NVARCHAR(2000),
  created_by VARCHAR(36),
  approved_by VARCHAR(36),
  approved_at TIMESTAMP
);

CREATE TABLE document_types (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  category NVARCHAR(100) NOT NULL,
  is_required BOOLEAN DEFAULT FALSE,
  validity_days INT,
  default_confidentiality NVARCHAR(50) NOT NULL,
  status NVARCHAR(50) NOT NULL
);

CREATE TABLE organization_files (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  document_type_id VARCHAR(36) NOT NULL,
  title NVARCHAR(200) NOT NULL,
  description NVARCHAR(2000),
  document_date DATE,
  expiry_date DATE,
  confidentiality_level NVARCHAR(50) NOT NULL,
  review_status NVARCHAR(50) NOT NULL,
  review_comment NVARCHAR(2000),
  tags NVARCHAR(500),
  contract_id VARCHAR(36),
  debt_id VARCHAR(36),
  payment_id VARCHAR(36),
  event_id VARCHAR(36),
  evaluation_period_id VARCHAR(36),
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

CREATE TABLE organization_file_versions (
  id VARCHAR(36) PRIMARY KEY,
  organization_file_id VARCHAR(36) NOT NULL,
  version_no INT NOT NULL,
  file_name NVARCHAR(255) NOT NULL,
  file_path NVARCHAR(500) NOT NULL,
  file_size BIGINT,
  mime_type NVARCHAR(100),
  version_note NVARCHAR(1000),
  uploaded_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE support_categories (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(150) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0
);

CREATE TABLE support_priorities (
  id VARCHAR(36) PRIMARY KEY,
  title NVARCHAR(100) NOT NULL,
  first_response_target_hours INT NOT NULL,
  resolution_target_hours INT NOT NULL
);

CREATE TABLE support_tickets (
  id VARCHAR(36) PRIMARY KEY,
  tracking_no NVARCHAR(100) NOT NULL UNIQUE,
  organization_id VARCHAR(36) NOT NULL,
  created_by VARCHAR(36) NOT NULL,
  category_id VARCHAR(36) NOT NULL,
  priority_id VARCHAR(36) NOT NULL,
  title NVARCHAR(200) NOT NULL,
  description NVARCHAR(4000) NOT NULL,
  status NVARCHAR(50) NOT NULL,
  assigned_to VARCHAR(36),
  first_response_at TIMESTAMP,
  last_updated_at TIMESTAMP,
  resolved_at TIMESTAMP,
  closed_reason NVARCHAR(1000),
  deleted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE support_messages (
  id VARCHAR(36) PRIMARY KEY,
  ticket_id VARCHAR(36) NOT NULL,
  sender_user_id VARCHAR(36) NOT NULL,
  message_type NVARCHAR(50) NOT NULL,
  message_text NVARCHAR(4000) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance_policies (
  id VARCHAR(36) PRIMARY KEY,
  version_no INT NOT NULL,
  unit_type NVARCHAR(50) NOT NULL,
  minimum_presence_count INT NOT NULL,
  maximum_absence_count INT NOT NULL,
  require_active_contract BOOLEAN DEFAULT FALSE,
  require_no_overdue_debt BOOLEAN DEFAULT FALSE,
  require_completed_documents BOOLEAN DEFAULT FALSE,
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance_records (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  attendance_date DATE NOT NULL,
  attendance_type NVARCHAR(50) NOT NULL,
  register_method NVARCHAR(50) NOT NULL,
  registered_by VARCHAR(36),
  validity_status NVARCHAR(50) NOT NULL,
  reject_reason NVARCHAR(1000),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE leave_requests (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason NVARCHAR(2000) NOT NULL,
  status NVARCHAR(50) NOT NULL,
  decided_by VARCHAR(36),
  decided_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance_status_snapshots (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  policy_id VARCHAR(36) NOT NULL,
  range_start DATE NOT NULL,
  range_end DATE NOT NULL,
  presence_count INT NOT NULL,
  absence_count INT NOT NULL,
  approved_leave_count INT NOT NULL,
  status_result NVARCHAR(50) NOT NULL,
  reasons_text NVARCHAR(2000),
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  actor_user_id VARCHAR(36),
  module_name NVARCHAR(100) NOT NULL,
  entity_type NVARCHAR(100) NOT NULL,
  entity_id VARCHAR(36) NOT NULL,
  action_name NVARCHAR(150) NOT NULL,
  old_values_json NVARCHAR(4000),
  new_values_json NVARCHAR(4000),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
