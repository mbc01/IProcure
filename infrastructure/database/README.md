# Database bootstrap

This directory is mounted into the local PostgreSQL container for deliberate bootstrap scripts. Do not add application schema casually here. The backend implementation milestone should choose and document a migration tool (proposed: Flyway) and keep versioned migrations in the backend service.
