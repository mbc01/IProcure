package com.iprocure.platform;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

/**
 * Opt-in real PostgreSQL persistence verification. It is deliberately skipped
 * in normal builds because it needs the local restricted verification role.
 */
@EnabledIfSystemProperty(named = "iprocure.postgresql.integration", matches = "true")
@SpringBootTest
@Transactional
class PostgreSqlRepositoryIntegrationTest {
    @Autowired OrganisationService organisations;
    @Autowired MembershipService memberships;
    @Autowired MembershipRepository membershipRepository;
    @Autowired AuditEventRepository auditEvents;

    @Test
    void persistsOrganisationMembershipAndAttributableAuditEvents() {
        String suffix = UUID.randomUUID().toString();
        String ownerSubject = "postgres-owner-" + suffix;
        Organisation organisation = organisations.create(
                ownerSubject, "PostgreSQL verification " + suffix, "PostgreSQL verification",
                OrganisationType.OTHER, null, "postgresql-test");
        Membership membership = memberships.add(
                organisation.id, ownerSubject, "postgres-member-" + suffix,
                Role.REQUESTER, "postgresql-test");

        assertThat(membershipRepository
                .findByOrganisationIdAndUserSubjectAndStatus(organisation.id, ownerSubject, MembershipStatus.ACTIVE))
                .isPresent();
        assertThat(membership.organisation.id).isEqualTo(organisation.id);
        assertThat(auditEvents.findAll())
                .filteredOn(event -> event.organisationId.equals(organisation.id))
                .extracting(event -> event.action)
                .containsExactlyInAnyOrder("ORGANISATION_CREATED", "MEMBERSHIP_CREATED");
    }
}
