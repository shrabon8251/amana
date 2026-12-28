package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.CheckIn;
import bd.amana.dto.ApiDtos.CheckInStatusDto;
import bd.amana.repository.CheckInRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;

/** Owner check-in. A missed check-in only moves the reminder state
 *  (OK → REMINDER_SENT → GRACE_PERIOD); it is never proof of death and
 *  never triggers an automatic data release. HUMAN_REVIEW is set only by
 *  a human, never by this code. */
@Service
@RequiredArgsConstructor
@Transactional
public class CheckInService {

    private static final Duration REMINDER_AFTER = Duration.ofDays(7);
    private static final Duration GRACE_AFTER = Duration.ofDays(14);

    private final CheckInRepository checkIns;
    private final AuditService audit;

    public CheckInStatusDto checkIn(AuthenticatedUser user) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can check in.");
        Instant now = Instant.now();
        var row = checkIns.findByFamilyId(user.familyId())
                .orElseGet(() -> CheckIn.builder()
                        .familyId(user.familyId()).ownerId(user.userId()).build());
        row.setLastCheckInAt(now);
        row.setNextReminderAt(now.plus(REMINDER_AFTER));
        row.setState(CheckIn.State.OK);
        checkIns.save(row);
        audit.info(user, "CHECK_IN", "session", null, user.name(), null);
        return statusOf(row);
    }

    @Transactional(readOnly = true)
    public CheckInStatusDto getStatus(AuthenticatedUser user) {
        return checkIns.findByFamilyId(user.familyId())
                .map(this::statusOf)
                .orElseGet(() -> new CheckInStatusDto(null, null, CheckIn.State.OK.name(),
                        "You have not checked in yet. Check in so your family knows you are okay.",
                        "আপনি এখনো চেক-ইন করেননি। চেক-ইন করুন যাতে পরিবার জানে আপনি ভালো আছেন।"));
    }

    private CheckInStatusDto statusOf(CheckIn row) {
        Instant last = row.getLastCheckInAt();
        CheckIn.State state = CheckIn.State.OK;
        String noteEn = "You checked in recently. If you miss a check-in, AMANA only sends reminders — it never releases your data automatically.";
        String noteBn = "আপনি সম্প্রতি চেক-ইন করেছেন। চেক-ইন মিস করলে AMANA শুধু রিমাইন্ডার পাঠায় — আপনার ডেটা কখনো নিজে থেকে ছেড়ে দেয় না।";
        if (last != null) {
            Duration overdue = Duration.between(last, Instant.now());
            if (overdue.compareTo(GRACE_AFTER) > 0) {
                state = CheckIn.State.GRACE_PERIOD;
                noteEn = "You have not checked in for over 14 days. Your family has been reminded — a human review is the next step, never an automatic release.";
                noteBn = "আপনি ১৪ দিনের বেশি চেক-ইন করেননি। পরিবারকে রিমাইন্ডার পাঠানো হয়েছে — পরের ধাপ মানুষের পর্যালোচনা, কখনো স্বয়ংক্রিয় মুক্তি নয়।";
            } else if (overdue.compareTo(REMINDER_AFTER) > 0) {
                state = CheckIn.State.REMINDER_SENT;
                noteEn = "You missed your check-in. A reminder was sent — your data stays private until a human reviews it.";
                noteBn = "আপনার চেক-ইন মিস হয়েছে। রিমাইন্ডার পাঠানো হয়েছে — মানুষের পর্যালোচনা ছাড়া আপনার ডেটা ব্যক্তিগতই থাকবে।";
            }
        }
        return new CheckInStatusDto(last, row.getNextReminderAt(), state.name(), noteEn, noteBn);
    }
}
