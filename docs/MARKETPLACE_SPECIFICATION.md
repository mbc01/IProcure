# Marketplace Specification

Suppliers register and manage their own business profile and listings. They may create listings individually or submit CSV/XLSX catalogues through a validated import workflow with preview, error reporting, duplicate handling, and explicit publish confirmation. Future feeds/API integrations use the integration gateway, not direct database access.

The central catalogue links supplier listings to normalized standard products where confidence permits; it must retain the supplier's original data and allow human correction. A listing belongs to its supplier organisation. It can be public to authorised IProcure buyers or restricted through explicit buyer-organisation grants. Buyers may browse eligible listings, ask for a quotation, or start a formal RFQ. Listings are not an assertion of availability, compliance, or endorsed supplier status.

Price comparisons normalize currency, unit of measure, tax status, quantity breaks, lead time, and observation time; they show source/provenance and do not silently substitute incomparable prices. Supplier verification, ranking, moderation, fees, and catalog quality thresholds are pending product-policy approval.
