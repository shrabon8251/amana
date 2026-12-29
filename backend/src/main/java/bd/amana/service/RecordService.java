package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.PermissionAction;
import bd.amana.domain.RecordCategory;
import bd.amana.domain.RecordEntity;
import bd.amana.domain.RecordStatus;
import bd.amana.dto.ApiDtos.RecordDto;
import bd.amana.dto.RequestDtos.CreateRecordRequest;
import bd.amana.dto.RequestDtos.UpdateRecordRequest;
import bd.amana.repository.EvidenceDocumentRepository;
import bd.amana.repository.PermissionRepository;
import bd.amana.repository.RecordRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Records. Reads are permission-filtered server-side in ONE query
 *  (owner: all family records; member: live VIEW grants only). */
@Service
@RequiredArgsConstructor
@Transactional
public class RecordService {

    private final RecordRepository records;
    private final EvidenceDocumentRepository documents;
    private final PermissionRepository permissions;
    private final PermissionChecker checker;
    private final FileStorageService storage;
    private final AuditService audit;

    private String familyId(AuthenticatedUser user) {
        if (user.familyId() == null) throw ApiException.forbidden("No family yet.");
        return user.familyId();
    }

    @Cacheable(value = "recordList",
            key = "#user.userId + ':' + #category + ':' + #status + ':' + #page + ':' + #size")
    @Transactional(readOnly = true)
    public Page<RecordDto> listRecords(AuthenticatedUser user, RecordCategory category,
                                       RecordStatus status, int page, int size) {
        List<String> ids = checker.visibleRecordIds(user);
        if (ids != null && ids.isEmpty()) return Page.empty();
        return records.findVisible(familyId(user), ids, category, status,
                        PageRequest.of(page, Math.min(size, 100)))
                .map(RecordDto::from);
    }

    /** Deliberately NOT cached: every read is written to the audit trail,
     *  and a cached hit would skip that write. */
    @Transactional(readOnly = true)
    public RecordDto getRecord(AuthenticatedUser user, String id) {
        RecordEntity rec = load(user, id);
        checker.require(user, rec, PermissionAction.VIEW, "VIEW_RECORD", "record", id);
        audit.allowed(user, "VIEW_RECORD", "record", id, rec.getTitle(), null);
        return RecordDto.from(rec);
    }

    @CacheEvict(value = {"recordList", "readiness"}, allEntries = true)
    public RecordDto createRecord(AuthenticatedUser user, CreateRecordRequest req) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can create records.");
        RecordEntity rec = records.save(RecordEntity.builder()
                .familyId(familyId(user)).createdBy(user.userId())
                .category(req.category()).title(req.title()).description(req.description())
                .reference(req.reference()).locationHint(req.locationHint()).notes(req.notes())
                .privateByChoice(Boolean.TRUE.equals(req.privateByChoice()))
                .status(RecordStatus.NEEDS_EVIDENCE).build());
        audit.allowed(user, "CREATE_RECORD", "record", rec.getId(), rec.getTitle(), null);
        return RecordDto.from(rec);
    }

    @CacheEvict(value = {"recordList", "readiness"}, allEntries = true)
    public RecordDto updateRecord(AuthenticatedUser user, String id, UpdateRecordRequest patch) {
        RecordEntity rec = load(user, id);
        checker.require(user, rec, PermissionAction.EDIT, "EDIT_RECORD", "record", id);
        if (patch.privateByChoice() != null) {
            if (!user.isOwner()) throw ApiException.forbidden("Only the owner can set the privacy preference.");
            rec.setPrivateByChoice(patch.privateByChoice());
        }
        if (patch.category() != null) rec.setCategory(patch.category());
        if (patch.title() != null) rec.setTitle(patch.title());
        if (patch.description() != null) rec.setDescription(patch.description());
        if (patch.reference() != null) rec.setReference(patch.reference());
        if (patch.locationHint() != null) rec.setLocationHint(patch.locationHint());
        if (patch.notes() != null) rec.setNotes(patch.notes());
        if (patch.status() != null) rec.setStatus(patch.status());
        audit.allowed(user, "EDIT_RECORD", "record", id, rec.getTitle(), null);
        return RecordDto.from(records.save(rec));
    }

    @CacheEvict(value = {"recordList", "permissions", "readiness"}, allEntries = true)
    public void deleteRecord(AuthenticatedUser user, String id) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can delete records.");
        RecordEntity rec = load(user, id);
        documents.findByRecordId(id).forEach(d -> {
            storage.delete(d.getStoredName());
            documents.delete(d);
        });
        permissions.findByRecordId(id).forEach(permissions::delete);
        records.delete(rec);
        audit.allowed(user, "DELETE_RECORD", "record", id, rec.getTitle(), null);
    }

    /** Package-visible for DocumentService: load or 404 (wrong family = 404). */
    RecordEntity load(AuthenticatedUser user, String id) {
        return records.findByIdAndFamilyId(id, familyId(user))
                .orElseThrow(() -> ApiException.notFound("Record"));
    }
}
