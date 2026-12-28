package bd.amana.security;

import bd.amana.ApiException;
import bd.amana.domain.User;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

/** Minimal JWT (HS256) built on the JDK + Jackson 3 only.
 *  No jjwt dependency: jjwt-jackson would drag Jackson 2
 *  (com.fasterxml.jackson) onto the classpath next to Jackson 3. */
@Component
public class JwtUtil {

    private final String secret;
    private final long expiryDays;
    private final ObjectMapper mapper;

    public JwtUtil(@Value("${amana.jwt.secret:}") String secret,
                   @Value("${amana.jwt.expiry-days:7}") long expiryDays,
                   ObjectMapper mapper) {
        this.secret = secret;
        this.expiryDays = expiryDays;
        this.mapper = mapper;
    }

    /** Fail fast at startup: a missing or short secret must never silently
     *  produce weak tokens. */
    @PostConstruct
    void checkSecret() {
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET must be set (amana.jwt.secret) and at least 32 characters.");
        }
    }

    public String createToken(User user) {
        try {
            long now = Instant.now().getEpochSecond();
            String header = base64Url(mapper.writeValueAsString(
                    Map.of("alg", "HS256", "typ", "JWT")));
            String payload = base64Url(mapper.writeValueAsString(Map.of(
                    "sub", user.getId(),
                    "email", user.getEmail(),
                    "name", user.getName(),
                    "role", user.getRole().name(),
                    "familyId", user.getFamilyId() == null ? "" : user.getFamilyId(),
                    "iat", now,
                    "exp", now + expiryDays * 86_400L)));
            String signingInput = header + "." + payload;
            return signingInput + "." + base64Url(hmac(signingInput));
        } catch (Exception e) {
            throw new IllegalStateException("Could not create JWT", e);
        }
    }

    /** Verifies signature + expiry and returns the caller. Any failure is 401. */
    public AuthenticatedUser parse(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) throw ApiException.unauthorized("Invalid token.");
            String signingInput = parts[0] + "." + parts[1];
            byte[] expected = hmac(signingInput);
            byte[] actual = Base64.getUrlDecoder().decode(parts[2]);
            if (!MessageDigest.isEqual(expected, actual)) {
                throw ApiException.unauthorized("Invalid token.");
            }
            @SuppressWarnings("unchecked")
            Map<String, Object> claims = mapper.readValue(
                    Base64.getUrlDecoder().decode(parts[1]), Map.class);
            long exp = ((Number) claims.get("exp")).longValue();
            if (Instant.now().getEpochSecond() >= exp) {
                throw ApiException.unauthorized("Token expired.");
            }
            String familyId = (String) claims.get("familyId");
            return new AuthenticatedUser(
                    (String) claims.get("sub"),
                    (String) claims.get("email"),
                    (String) claims.get("name"),
                    bd.amana.domain.Role.valueOf((String) claims.get("role")),
                    familyId == null || familyId.isBlank() ? null : familyId);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw ApiException.unauthorized("Invalid token.");
        }
    }

    private byte[] hmac(String input) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return mac.doFinal(input.getBytes(StandardCharsets.UTF_8));
    }

    private static String base64Url(String text) {
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }

    private static String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
