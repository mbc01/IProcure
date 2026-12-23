ALTER TABLE organisations
  ADD CONSTRAINT chk_organisations_type CHECK (organisation_type IN ('PRIVATE_COMPANY', 'NGO', 'CONSTRUCTION', 'MINING', 'OTHER'));

ALTER TABLE organisations
  ADD CONSTRAINT chk_organisations_status CHECK (status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED'));

ALTER TABLE memberships
  ADD CONSTRAINT chk_memberships_role CHECK (role IN ('PLATFORM_ADMIN', 'ORGANISATION_ADMIN', 'PROCUREMENT_OFFICER', 'REQUESTER', 'APPROVER', 'FINANCE_OFFICER', 'GOODS_RECEIVER', 'AUDITOR', 'SUPPLIER_ADMIN', 'SUPPLIER_USER'));

ALTER TABLE memberships
  ADD CONSTRAINT chk_memberships_status CHECK (status IN ('ACTIVE', 'INVITED', 'SUSPENDED', 'REVOKED'));

ALTER TABLE audit_events
  ADD CONSTRAINT chk_audit_events_outcome CHECK (outcome IN ('SUCCESS', 'FAILURE'));
