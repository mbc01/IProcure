CREATE TABLE supplier_profiles (
  id UUID PRIMARY KEY,
  organisation_id UUID NOT NULL UNIQUE REFERENCES organisations(id),
  legal_name VARCHAR(255) NOT NULL,
  registration_number VARCHAR(100),
  contact_email VARCHAR(320) NOT NULL,
  contact_phone VARCHAR(50),
  address_line VARCHAR(255), city VARCHAR(100), country_code VARCHAR(2) NOT NULL,
  business_category VARCHAR(100),
  registration_status VARCHAR(30) NOT NULL,
  verification_status VARCHAR(30) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT uq_supplier_registration UNIQUE (registration_number),
  CONSTRAINT chk_supplier_registration_status CHECK (registration_status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED')),
  CONSTRAINT chk_supplier_verification_status CHECK (verification_status IN ('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED', 'SUSPENDED'))
);
CREATE INDEX idx_supplier_profiles_status ON supplier_profiles (verification_status, city);

CREATE TABLE supplier_documents (
  id UUID PRIMARY KEY, supplier_profile_id UUID NOT NULL REFERENCES supplier_profiles(id),
  document_type VARCHAR(50) NOT NULL, original_filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(100) NOT NULL, size_bytes BIGINT NOT NULL,
  storage_key VARCHAR(512) NOT NULL UNIQUE, status VARCHAR(30) NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id), created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT chk_supplier_document_size CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  CONSTRAINT chk_supplier_document_status CHECK (status IN ('PENDING_STORAGE', 'AVAILABLE', 'REJECTED', 'REMOVED'))
);
CREATE INDEX idx_supplier_documents_profile ON supplier_documents (supplier_profile_id, created_at);

CREATE TABLE supplier_verification_reviews (
  id UUID PRIMARY KEY, supplier_profile_id UUID NOT NULL REFERENCES supplier_profiles(id),
  reviewer_user_id UUID NOT NULL REFERENCES users(id), previous_status VARCHAR(30) NOT NULL,
  new_status VARCHAR(30) NOT NULL, decision VARCHAR(30) NOT NULL,
  notes TEXT, created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT chk_supplier_review_decision CHECK (decision IN ('REQUESTED', 'APPROVED', 'REJECTED', 'SUSPENDED', 'REINSTATED'))
);
CREATE INDEX idx_supplier_reviews_profile_time ON supplier_verification_reviews (supplier_profile_id, created_at);

CREATE TABLE products (
  id UUID PRIMARY KEY, product_name VARCHAR(255) NOT NULL, description TEXT, category VARCHAR(100) NOT NULL,
  brand VARCHAR(100), manufacturer VARCHAR(255), model VARCHAR(100), unit_of_measure VARCHAR(30) NOT NULL,
  specifications TEXT NOT NULL, status VARCHAR(30) NOT NULL, created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT chk_product_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  CONSTRAINT uq_product_identity UNIQUE (product_name, category, manufacturer, model, unit_of_measure)
);
CREATE INDEX idx_products_search ON products (category, status, product_name);

CREATE TABLE supplier_listings (
  id UUID PRIMARY KEY, supplier_profile_id UUID NOT NULL REFERENCES supplier_profiles(id), product_id UUID NOT NULL REFERENCES products(id),
  supplier_sku VARCHAR(100), unit_price NUMERIC(19,4) NOT NULL, currency_code VARCHAR(3) NOT NULL,
  unit_of_measure VARCHAR(30) NOT NULL, minimum_order_quantity NUMERIC(19,4), availability VARCHAR(50) NOT NULL,
  location VARCHAR(150), delivery_terms VARCHAR(255), warranty_terms VARCHAR(255), tax_included BOOLEAN NOT NULL,
  transport_included BOOLEAN NOT NULL, visibility VARCHAR(30) NOT NULL, status VARCHAR(30) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT uq_supplier_listing_sku UNIQUE (supplier_profile_id, supplier_sku),
  CONSTRAINT chk_listing_price CHECK (unit_price >= 0),
  CONSTRAINT chk_listing_moq CHECK (minimum_order_quantity IS NULL OR minimum_order_quantity > 0),
  CONSTRAINT chk_listing_visibility CHECK (visibility IN ('PUBLIC', 'RESTRICTED')),
  CONSTRAINT chk_listing_status CHECK (status IN ('DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED'))
);
CREATE INDEX idx_listings_product_discovery ON supplier_listings (product_id, status, visibility, location);
CREATE INDEX idx_listings_supplier ON supplier_listings (supplier_profile_id, status);

CREATE TABLE listing_visibility_grants (
  id UUID PRIMARY KEY, listing_id UUID NOT NULL REFERENCES supplier_listings(id), buyer_organisation_id UUID NOT NULL REFERENCES organisations(id),
  created_by UUID NOT NULL REFERENCES users(id), created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT uq_listing_visibility_grant UNIQUE (listing_id, buyer_organisation_id)
);

CREATE TABLE price_observations (
  id UUID PRIMARY KEY, product_id UUID NOT NULL REFERENCES products(id), listing_id UUID NOT NULL REFERENCES supplier_listings(id),
  observed_price NUMERIC(19,4) NOT NULL, currency_code VARCHAR(3) NOT NULL, unit_of_measure VARCHAR(30) NOT NULL,
  source VARCHAR(50) NOT NULL, location VARCHAR(150), tax_included BOOLEAN NOT NULL, transport_included BOOLEAN NOT NULL,
  specification_snapshot TEXT NOT NULL, observed_at TIMESTAMP WITH TIME ZONE NOT NULL, created_by UUID NOT NULL REFERENCES users(id),
  CONSTRAINT chk_price_observation_price CHECK (observed_price >= 0)
);
CREATE INDEX idx_price_observations_listing_time ON price_observations (listing_id, observed_at DESC);
CREATE INDEX idx_price_observations_product_time ON price_observations (product_id, observed_at DESC);
