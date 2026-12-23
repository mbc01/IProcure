CREATE TABLE catalogue_import_batches (
  id UUID PRIMARY KEY,
  organisation_id UUID NOT NULL REFERENCES organisations(id),
  created_by UUID NOT NULL REFERENCES users(id),
  import_kind VARCHAR(20) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  source_sha256 VARCHAR(64) NOT NULL,
  status VARCHAR(20) NOT NULL,
  row_count INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  CONSTRAINT chk_import_kind CHECK (import_kind IN ('PRODUCT','LISTING')),
  CONSTRAINT chk_import_status CHECK (status IN ('PREVIEW','IMPORTED')),
  CONSTRAINT chk_import_row_count CHECK (row_count BETWEEN 1 AND 500)
);
CREATE INDEX idx_catalogue_imports_org_time ON catalogue_import_batches (organisation_id,created_at DESC);
CREATE TABLE catalogue_import_rows (
  id UUID PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES catalogue_import_batches(id),
  row_number INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  validation_error VARCHAR(2000),
  result_id UUID,
  CONSTRAINT uq_catalogue_import_row UNIQUE (batch_id,row_number)
);
CREATE INDEX idx_catalogue_import_rows_batch ON catalogue_import_rows (batch_id,row_number);
