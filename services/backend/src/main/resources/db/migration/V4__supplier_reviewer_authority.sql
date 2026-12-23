CREATE TABLE platform_supplier_reviewers (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  appointed_at TIMESTAMP WITH TIME ZONE NOT NULL,
  appointed_by UUID REFERENCES users(id),
  active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX idx_supplier_reviewers_active ON platform_supplier_reviewers (active);
