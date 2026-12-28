package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.FamilyMember;
import bd.amana.domain.PermissionAction;
import bd.amana.domain.RecordEntity;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.PermissionRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

/** THE permission rule, in exactly one place (API_CONTRACT.md):
 *  <ul>
 *    <li>The owner of the family sees everything in it.</li>
 *    <li>A family member sees only records with a LIVE grant (not revoked,
 *        not expired) containing the requested action.</li>
 *    <li>An emergency contact has no record access unless explicitly granted.</li>
 *    <li>A record outside the caller's family is 404, never 403 — the
 *        caller must not learn it exists.</li>
 *  </ul>
 *  Every record/document/permission/AI check in the codebase goes through
 *  here. Controllers never check permissions themselves. */
@Service
@RequiredArgsConstructor
public class PermissionChecker {

    private final PermissionRepository permissions;
    private final FamilyMemberRepository members;
    private final AuditService audit;

    /** The caller's member row in their family, or null (owner rows exist
     *  too, but owners never need a grant). */
    public String memberIdFor(AuthenticatedUser user) {
        if (user.familyId() == null) return null;
        return members.findByFamilyIdAndUserId(user.familyId(), user.userId())
                .map(FamilyMember::getId).orElse(null);
    }

    /** All record ids the caller may VIEW right now. Owners get null
     *  (meaning "all family records"); members get the live-grant list. */
    public List<String> visibleRecordIds(AuthenticatedUser user) {
        if (user.isOwner()) return null;
        String memberId = memberIdFor(user);
        if (memberId == null) return List.of();
        return permissions.findLiveRecordIds(memberId, PermissionAction.VIEW, LocalDate.now());
    }

    /** Throws 404 (wrong family) or 403 (no live grant, denial audited).
     *  {@code auditAction}/{@code resourceType}/{@code resourceId} describe
     *  what was attempted, e.g. DOWNLOAD_DOCUMENT / document / doc-1. */
    public void require(AuthenticatedUser user, RecordEntity record, PermissionAction action,
                        String auditAction, String resourceType, String resourceId) {
        if (!record.getFamilyId().equals(user.familyId())) {
            throw ApiException.notFound("Record");
        }
        if (user.isOwner()) return;
        String memberId = memberIdFor(user);
        boolean ok = memberId != null && permissions.hasLiveGrant(
                record.getId(), memberId, action, LocalDate.now());
        if (!ok) {
            String detail = "No " + action.name() + " grant for this record.";
            audit.denied(user, auditAction, resourceType, resourceId, record.getTitle(), detail);
            throw ApiException.forbidden(detail);
        }
    }
}
