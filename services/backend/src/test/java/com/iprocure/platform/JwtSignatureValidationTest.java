package com.iprocure.platform;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

class JwtSignatureValidationTest {
    @Test
    void acceptsTokenSignedByTrustedKeyAndRejectsTokenSignedByAnotherKey() throws Exception {
        RSAKey trustedKey = new RSAKeyGenerator(2048).keyID("trusted").generate();
        RSAKey untrustedKey = new RSAKeyGenerator(2048).keyID("untrusted").generate();
        var decoder = NimbusJwtDecoder.withPublicKey(trustedKey.toRSAPublicKey()).build();

        assertThatCode(() -> decoder.decode(tokenSignedBy(trustedKey))).doesNotThrowAnyException();
        assertThatThrownBy(() -> decoder.decode(tokenSignedBy(untrustedKey))).isInstanceOf(JwtException.class);
    }

    private String tokenSignedBy(RSAKey key) {
        var encoder = new NimbusJwtEncoder(new ImmutableJWKSet<SecurityContext>(new JWKSet(key)));
        var now = Instant.now();
        return encoder.encode(JwtEncoderParameters.from(JwtClaimsSet.builder()
                .issuer("https://issuer.example")
                .subject("trusted-subject")
                .audience(List.of("iprocure-api"))
                .issuedAt(now)
                .expiresAt(now.plusSeconds(300))
                .build())).getTokenValue();
    }
}
