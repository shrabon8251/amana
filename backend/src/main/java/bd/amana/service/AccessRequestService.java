package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.AccessRequest;
import bd.amana.domain.AppNotification;
import bd.amana.domain.Permission;
import bd.amana.domain.PermissionAction;
import bd.amana.dto.ApiDtos.AccessRequestDto;
import bd.amana.dto.RequestDtos.ReviewAccessRequestRequest;
import bd.amana.repository.AccessRequestRepository;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.FamilyRepository;
import bd.amana.repository.PermissionRepository;
import bd.amana.repository.RecordRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/** Access requests: human review only — never automatic. Approval creates
 *  a 7-day VIEW grant; denial keeps the record blocked. */
@Service
@RequiredArgsConstructor
@Transactional
public class AccessRequestService {

    private final AccessRequestRepository requests;
    private final RecordRepository records;
    private final FamilyMemberRepository members;
    private final FamilyRepository families;
    private final PermissionRepository permissions;
    private final PermissionChecker checker;
    private final AuditService audit;
    private final NotificationService notifications;

    @Transactional(readOnly = true)
    public List<AccessRequestDto> listAccessRequests(AuthenticatedUser user) {
        List<AccessRequest> list = user.isOwner()
                ? requests.findByFamilyIdOrderByCreatedAtDesc(user.familyId())
                : requests.findByFamilyIdAndRequesterIdOrderByCreatedAtDesc(
                        user.familyId(), user.userId());
        return list.stream().map(AccessRequestDto::from).toList();
    }

    public AccessRequestDto requestAccess(AuthenticatedUser user, String recordId, String reason) {
        var rec = records.findByIdAndFamilyId(recordId, user.familyId())
                .orElseThrow(() -> ApiException.notFound("Record"));
        if (user.isOwner()) throw ApiException.badRequest("Owners already have access.");
        String memberId = checker.memberIdFor(user);
        if (memberId != null && permissions.hasLiveGrant(
                recordId, memberId, PermissionAction.VIEW, LocalDate.now())) {
            throw ApiException.badRequest("You already have access to this record.");
        }
        AccessRequest req = requests.save(AccessRequest.builder()
                .familyId(user.familyId()).recordId(recordId).recordTitle(rec.getTitle())
                .requesterId(user.userId()).requesterName(user.name()).reason(reason).build());
        audit.info(user, "REQUEST_ACCESS", "record", recordId, rec.getTitle(), reason);
        families.findById(user.familyId()).ifPresent(f -> notifications.notify(
                f.getOwnerId(), user.familyId(), AppNotification.Kind.ACCESS_REQUEST,
                user.name() + " requested access to " + rec.getTitle(),
                user.name() + " " + rec.getTitle() + "-এর অনুমতি চেয়েছেন",
                user.name() + " wants to see \"" + rec.getTitle() + "\". Reason: " + reason,
                user.name() + " \"" + rec.getTitle() + "\" দেখতে চান। কারণ: " + reason,
                "permissions"));
        return AccessRequestDto.from(req);
    }

    @CacheEvict(value = {"permissions", "recordList"}, allEntries = true)
    public AccessRequestDto reviewAccessRequest(AuthenticatedUser user, String id,
                                                ReviewAccessRequestRequest req) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can review access requests.");
        AccessRequest ar = requests.findByIdAndFamilyId(id, user.familyId())
                .orElseThrow(() -> ApiException.notFound("Access request"));
        if (ar.getStatus() != AccessRequest.Status.PENDING) {
            throw ApiException.badRequest("This request was already reviewed.");
        }
        ar.setStatus(req.decision());
        ar.setReviewedBy(user.userId());
        ar.setReviewedAt(Instant.now());
        if (req.decision() == AccessRequest.Status.APPROVED) {
            LocalDate until = LocalDate.now().plusDays(7);
            ar.setGrantExpiresAt(until);
            members.findByFamilyIdAndUserId(user.familyId(), ar.getRequesterId())
                    .ifPresent(m -> {
                        permissions.findByRecordIdAndMemberIdAndRevokedAtIsNull(
                                        ar.getRecordId(), m.getId())
                                .forEach(p -> {
                                    p.setRevokedAt(Instant.now());
                                    permissions.save(p);
                                });
                        permissions.save(Permission.builder()
                                .recordId(ar.getRecordId()).memberId(m.getId())
                                .memberName(m.getName())
                                .actions(Set.of(PermissionAction.VIEW))
                                .grantedBy(user.userId()).expiresAt(until).build());
                    });
        }
        requests.save(ar);
        audit.allowed(user, "REVIEW_ACCESS_REQUEST", "record", ar.getRecordId(),
                ar.getRecordTitle(), req.decision().name());
        notifications.notify(ar.getRequesterId(), user.familyId(),
                req.decision() == AccessRequest.Status.APPROVED
                        ? AppNotification.Kind.PERMISSION_CHANGE
                        : AppNotification.Kind.ACCESS_REQUEST,
                req.decision() == AccessRequest.Status.APPROVED
                        ? "Access approved for " + ar.getRecordTitle()
                        : "Access denied for " + ar.getRecordTitle(),
                req.decision() == AccessRequest.Status.APPROVED
                        ? ar.getRecordTitle() + "-এর অনুমতি দেওয়া হয়েছে"
                        : ar.getRecordTitle() + "-এর অনুমতি দেওয়া হয়নি",
                req.decision() == AccessRequest.Status.APPROVED
                        ? "You can view \"" + ar.getRecordTitle() + "\" for 7 days."
                        : "Your request to see \"" + ar.getRecordTitle() + "\" was denied.",
                req.decision() == AccessRequest.Status.APPROVED
                        ? "আপনি ৭ দিনের জন্য \"" + ar.getRecordTitle() + "\" দেখতে পারবেন।"
                        : "আপনার \"" + ar.getRecordTitle() + "\" দেখার অনুরোধ বাতিল হয়েছে।",
                "permissions");
        return AccessRequestDto.from(ar);
    }
}
