package com.iprocure.platform;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;

class OidcAudienceValidatorTest {
    @Test
    void acceptsExpectedAudience() {
        var now = Instant.now();

        assertThat(new OidcAudienceValidator("iprocure-api").validate(jwt(
                "https://issuer.example", List.of("iprocure-api"), now, now.plusSeconds(300), now.minusSeconds(1)))
                .hasErrors()).isFalse();
    }

    @Test
    void rejectsMissingOrIncorrectAudience() {
        var now = Instant.now();
        var validator = new OidcAudienceValidator("iprocure-api");

        assertThat(validator.validate(jwt(
                "https://issuer.example", List.of(), now, now.plusSeconds(300), now.minusSeconds(1))).hasErrors())
                .isTrue();
        assertThat(validator.validate(jwt(
                "https://issuer.example", List.of("another-api"), now, now.plusSeconds(300), now.minusSeconds(1))).hasErrors())
                .isTrue();
    }

    @Test
    void issuerValidatorRejectsWrongIssuer() {
        var now = Instant.parse("2026-01-01T00:00:00Z");
        var validator = new JwtClaimValidator<String>(JwtClaimNames.ISS, "https://issuer.example"::equals);

        assertThat(validator.validate(jwt(
                "https://other.example", List.of("iprocure-api"), now, now.plusSeconds(300), now.minusSeconds(1)))
                .hasErrors()).isTrue();
    }

    @Test
    void timestampValidatorRejectsExpiredTokenOutsideClockSkew() {
        var now = Instant.parse("2026-01-01T00:00:00Z");
        var validator = timestampValidatorAt(now);

        assertThat(validator.validate(jwt(
                "https://issuer.example", List.of("iprocure-api"), now.minusSeconds(700), now.minusSeconds(600), now.minusSeconds(700)))
                .hasErrors()).isTrue();
    }

    @Test
    void timestampValidatorRejectsNotYetValidToken() {
        var now = Instant.parse("2026-01-01T00:00:00Z");
        var validator = timestampValidatorAt(now);

        assertThat(validator.validate(jwt(
                "https://issuer.example", List.of("iprocure-api"), now, now.plusSeconds(600), now.plusSeconds(300)))
                .hasErrors()).isTrue();
    }

    private JwtTimestampValidator timestampValidatorAt(Instant now) {
        var validator = new JwtTimestampValidator();
        validator.setClock(Clock.fixed(now, ZoneOffset.UTC));
        return validator;
    }

    private Jwt jwt(String issuer, List<String> audience, Instant issuedAt, Instant expiresAt, Instant notBefore) {
        return Jwt.withTokenValue("test-token")
                .header("alg", "RS256")
                .issuer(issuer)
                .subject("trusted-subject")
                .audience(audience)
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .notBefore(notBefore)
                .build();
    }
}
