package bd.amana.service;

import bd.amana.domain.AuditEntry;
import bd.amana.dto.ApiDtos.AuditEntryDto;
import bd.amana.repository.AuditRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Audit trail writer. Every call runs in its OWN transaction
 *  (REQUIRES_NEW) so a denial entry is committed even though the calling
 *  service then throws the 403 that rolls its own transaction back.
 *  Without this, denied attempts would silently vanish from the trail. */
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditRepository auditRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(String familyId, AuthenticatedUser actor, String action,
                    String resourceType, String resourceId, String resourceTitle,
                    AuditEntry.Outcome outcome, String detail) {
        auditRepository.save(AuditEntry.builder()
                .familyId(familyId)
                .actorId(actor.userId())
                .actorName(actor.name())
                .action(action)
                .resourceType(resourceType)
                .resourceId(resourceId)
                .resourceTitle(resourceTitle)
                .outcome(outcome)
                .detail(detail)
                .build());
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void allowed(AuthenticatedUser actor, String action, String resourceType,
                        String resourceId, String resourceTitle, String detail) {
        log(actor.familyId(), actor, action, resourceType, resourceId, resourceTitle,
                AuditEntry.Outcome.ALLOWED, detail);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void denied(AuthenticatedUser actor, String action, String resourceType,
                       String resourceId, String resourceTitle, String detail) {
        log(actor.familyId(), actor, action, resourceType, resourceId, resourceTitle,
                AuditEntry.Outcome.DENIED, detail);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void info(AuthenticatedUser actor, String action, String resourceType,
                     String resourceId, String resourceTitle, String detail) {
        log(actor.familyId(), actor, action, resourceType, resourceId, resourceTitle,
                AuditEntry.Outcome.INFO, detail);
    }

    /** Owner sees the family trail; a member sees only their own entries;
     *  ADMIN sees platform-level entries (all families). */
    @Transactional(readOnly = true)
    public List<AuditEntryDto> list(AuthenticatedUser actor, int limit) {
        var page = PageRequest.of(0, Math.min(Math.max(limit, 1), 500));
        if (actor.role() == bd.amana.domain.Role.ADMIN) {
            var sorted = PageRequest.of(0, Math.min(Math.max(limit, 1), 500),
                    org.springframework.data.domain.Sort.by(
                            org.springframework.data.domain.Sort.Direction.DESC, "timestamp"));
            return auditRepository.findAll(sorted).stream().map(AuditEntryDto::from).toList();
        }
        var entries = auditRepository.findByFamilyIdOrderByTimestampDesc(actor.familyId(), page);
        if (actor.isOwner()) return entries.map(AuditEntryDto::from).getContent();
        return entries.stream().filter(e -> e.getActorId().equals(actor.userId()))
                .map(AuditEntryDto::from).toList();
    }
}
