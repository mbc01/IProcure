package com.iprocure.platform;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.dao.DataIntegrityViolationException;

/** Verifies that a failed audit write rolls back the related business write. */
@SpringBootTest
class TransactionRollbackIntegrationTest {
    @Autowired OrganisationService organisations;
    @Autowired OrganisationRepository organisationRepository;
    @Autowired MembershipRepository membershipRepository;
    @MockBean AuditEventRepository auditEvents;

    @Test
    void rollsBackOrganisationAndMembershipWhenAuditWriteFails() {
        long organisationsBefore = organisationRepository.count();
        long membershipsBefore = membershipRepository.count();
        when(auditEvents.save(any(AuditEvent.class))).thenThrow(new DataIntegrityViolationException("simulated audit failure"));

        assertThatThrownBy(() -> organisations.create(
                "rollback-" + UUID.randomUUID(), "Rollback test", "Rollback test",
                OrganisationType.OTHER, null, "test-correlation"))
                .isInstanceOf(DataIntegrityViolationException.class);

        assertThat(organisationRepository.count()).isEqualTo(organisationsBefore);
        assertThat(membershipRepository.count()).isEqualTo(membershipsBefore);
    }
}
