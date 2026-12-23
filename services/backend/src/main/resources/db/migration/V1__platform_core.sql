CREATE TABLE organisations (
  id UUID PRIMARY KEY, legal_name VARCHAR(255) NOT NULL, display_name VARCHAR(255) NOT NULL,
  organisation_type VARCHAR(50) NOT NULL, registration_number VARCHAR(100), status VARCHAR(30) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT uq_organisation_registration UNIQUE (registration_number)
);
CREATE TABLE users (
  id UUID PRIMARY KEY, subject VARCHAR(255) NOT NULL UNIQUE, created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE TABLE memberships (
  id UUID PRIMARY KEY, organisation_id UUID NOT NULL REFERENCES organisations(id), user_id UUID NOT NULL REFERENCES users(id),
  role VARCHAR(50) NOT NULL, status VARCHAR(30) NOT NULL, created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT uq_membership UNIQUE (organisation_id, user_id)
);
CREATE INDEX idx_memberships_organisation_user ON memberships (organisation_id, user_id);
CREATE TABLE audit_events (
  id UUID PRIMARY KEY, organisation_id UUID REFERENCES organisations(id), actor_user_id UUID NOT NULL REFERENCES users(id), action VARCHAR(100) NOT NULL, entity_type VARCHAR(100) NOT NULL,
  entity_id UUID, occurred_at TIMESTAMP WITH TIME ZONE NOT NULL, correlation_id VARCHAR(100), metadata TEXT NOT NULL, outcome VARCHAR(30) NOT NULL
);
CREATE INDEX idx_audit_events_organisation_time ON audit_events (organisation_id, occurred_at);
CREATE INDEX idx_audit_events_entity ON audit_events (entity_type, entity_id);
