package bd.amana.service;

import bd.amana.ApiException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Short-lived login OTPs, kept in memory (no SMS/email provider yet).
 *  <ul>
 *    <li>6-digit code, 5-minute expiry, max 5 verify attempts, then the
 *        code is destroyed (replay-protected).</li>
 *    <li>Max 3 code requests per identifier per 15 minutes (rate-limited).</li>
 *    <li>The code is logged at INFO for local testing only — a real SMS/email
 *        sender replaces that line before any production use.</li>
 *    <li>The demo OTP {@code 1234} can never match: codes are always 6 digits.</li>
 *  </ul> */
@Service
@Slf4j
public class OtpService {

    private static final Duration CODE_TTL = Duration.ofMinutes(5);
    private static final Duration REQUEST_WINDOW = Duration.ofMinutes(15);
    private static final int MAX_REQUESTS_PER_WINDOW = 3;
    private static final int MAX_ATTEMPTS = 5;

    private record Entry(String code, Instant expiresAt, int attempts) {
    }

    private final SecureRandom random = new SecureRandom();
    private final Map<String, Entry> codes = new ConcurrentHashMap<>();
    private final Map<String, Deque<Instant>> requests = new ConcurrentHashMap<>();

    @Value("${amana.dev-otp-enabled:true}")
    private boolean devOtpEnabled;

    /** Issues a code for the identifier. Returns the code (also logged). */
    public String requestCode(String identifier) {
        if (!devOtpEnabled) throw new ApiException(503, "OTP delivery is not configured. Sign in with your password.");
        Deque<Instant> history = requests.computeIfAbsent(identifier, k -> new ArrayDeque<>());
        Instant cutoff = Instant.now().minus(REQUEST_WINDOW);
        synchronized (history) {
            history.removeIf(t -> t.isBefore(cutoff));
            if (history.size() >= MAX_REQUESTS_PER_WINDOW) {
                throw ApiException.badRequest("Too many OTP requests. Try again in 15 minutes.");
            }
            history.addLast(Instant.now());
        }
        String code = String.format("%06d", random.nextInt(1_000_000));
        codes.put(identifier, new Entry(code, Instant.now().plus(CODE_TTL), 0));
        log.info("OTP for {}: {} (dev only — replace with SMS/email before production)", identifier, code);
        return code;
    }

    /** Verifies and consumes the code. Any failure is 401. */
    public boolean verify(String identifier, String otp) {
        Entry entry = codes.get(identifier);
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            codes.remove(identifier);
            throw ApiException.unauthorized("Wrong or expired OTP.");
        }
        if (entry.attempts() >= MAX_ATTEMPTS) {
            codes.remove(identifier);
            throw ApiException.unauthorized("Too many wrong attempts. Request a new OTP.");
        }
        if (!entry.code().equals(otp)) {
            codes.put(identifier, new Entry(entry.code(), entry.expiresAt(), entry.attempts() + 1));
            throw ApiException.unauthorized("Wrong or expired OTP.");
        }
        codes.remove(identifier);
        return true;
    }

    /** Test-only hook: lets a test read the code it just requested. */
    public String peekCodeForTest(String identifier) {
        Entry entry = codes.get(identifier);
        return entry == null ? null : entry.code();
    }
}
