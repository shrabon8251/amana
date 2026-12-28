package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.AppNotification;
import bd.amana.domain.Permission;
import bd.amana.domain.PermissionAction;
import bd.amana.dto.ApiDtos.PermissionDto;
import bd.amana.dto.RequestDtos.GrantPermissionRequest;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.PermissionRepository;
import bd.amana.repository.RecordRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/** Record-level grants. Granting replaces any live grant for the same
 *  member + record; revoking stops access immediately. */
@Service
@RequiredArgsConstructor
@Transactional
public class PermissionService {

    private final PermissionRepository permissions;
    private final RecordRepository records;
    private final FamilyMemberRepository members;
    private final PermissionChecker checker;
    private final AuditService audit;
    private final NotificationService notifications;

    @Cacheable(value = "permissions", key = "#user.userId + ':' + #recordId")
    @Transactional(readOnly = true)
    public List<PermissionDto> listPermissions(AuthenticatedUser user, String recordId) {
        List<Permission> list;
        if (user.isOwner()) {
            list = recordId != null
                    ? permissions.findByRecordId(recordId)
                    : permissions.findByFamilyId(user.familyId());
        } else {
            // A member sees only their own grants.
            String memberId = checker.memberIdFor(user);
            list = memberId == null ? List.of()
                    : permissions.findByMemberId(memberId).stream()
                            .filter(p -> recordId == null || p.getRecordId().equals(recordId))
                            .toList();
        }
        return list.stream().map(PermissionDto::from).toList();
    }

    @CacheEvict(value = {"permissions", "recordList", "readiness"}, allEntries = true)
    public PermissionDto grantPermission(AuthenticatedUser user, GrantPermissionRequest req) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can grant permissions.");
        var rec = records.findByIdAndFamilyId(req.recordId(), user.familyId())
                .orElseThrow(() -> ApiException.notFound("Record"));
        var member = members.findByIdAndFamilyId(req.memberId(), user.familyId())
                .orElseThrow(() -> ApiException.notFound("Member"));
        // Replace any existing live grant for this member + record.
        permissions.findByRecordIdAndMemberIdAndRevokedAtIsNull(req.recordId(), req.memberId())
                .forEach(p -> {
                    p.setRevokedAt(Instant.now());
                    permissions.save(p);
                });
        Permission perm = permissions.save(Permission.builder()
                .recordId(req.recordId()).memberId(req.memberId()).memberName(member.getName())
                .actions(req.actions()).grantedBy(user.userId()).expiresAt(req.expiresAt()).build());
        audit.allowed(user, "GRANT_PERMISSION", "record", rec.getId(), rec.getTitle(),
                req.actions() + " → " + member.getName());
        if (member.getUserId() != null) {
            notifications.notify(member.getUserId(), user.familyId(),
                    AppNotification.Kind.PERMISSION_CHANGE,
                    member.getName() + " can now access " + rec.getTitle(),
                    member.getName() + " এখন " + rec.getTitle() + " দেখতে পারবেন",
                    user.name() + " granted " + req.actions() + " on " + rec.getTitle() + ".",
                    user.name() + " " + rec.getTitle() + "-এ " + req.actions() + " অনুমতি দিয়েছেন।",
                    "permissions");
        }
        return PermissionDto.from(perm);
    }

    @CacheEvict(value = {"permissions", "recordList", "readiness"}, allEntries = true)
    public PermissionDto revokePermission(AuthenticatedUser user, String id) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can revoke permissions.");
        Permission perm = permissions.findById(id)
                .orElseThrow(() -> ApiException.notFound("Permission"));
        records.findByIdAndFamilyId(perm.getRecordId(), user.familyId())
                .orElseThrow(() -> ApiException.notFound("Permission"));
        perm.setRevokedAt(Instant.now());
        permissions.save(perm);
        audit.allowed(user, "REVOKE_PERMISSION", "permission", id, perm.getMemberName(), null);
        members.findById(perm.getMemberId()).ifPresent(m -> {
            if (m.getUserId() != null) {
                notifications.notify(m.getUserId(), user.familyId(),
                        AppNotification.Kind.PERMISSION_CHANGE,
                        "Access changed for " + perm.getMemberName(),
                        perm.getMemberName() + "-এর অনুমতি পরিবর্তন হয়েছে",
                        "Access to a record was revoked.",
                        "একটি রেকর্ডের অনুমতি বাতিল করা হয়েছে।",
                        "permissions");
            }
        });
        return PermissionDto.from(perm);
    }
}
