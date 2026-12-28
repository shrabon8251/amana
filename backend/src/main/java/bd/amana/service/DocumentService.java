package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.EvidenceDocument;
import bd.amana.domain.PermissionAction;
import bd.amana.domain.RecordEntity;
import bd.amana.domain.RecordStatus;
import bd.amana.dto.ApiDtos.EvidenceDocumentDto;
import bd.amana.repository.EvidenceDocumentRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/** Document vault. Files live in private local storage; only metadata is
 *  in the database, and every download re-checks the DOWNLOAD grant. */
@Service
@RequiredArgsConstructor
@Transactional
public class DocumentService {

    private static final long MAX_BYTES = 10L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "application/pdf",
            "image/png", "image/jpeg", "image/webp", "image/gif",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain");

    private final EvidenceDocumentRepository documents;
    private final PermissionChecker checker;
    private final FileStorageService storage;
    private final AuditService audit;
    private final RecordService recordService;

    @Transactional(readOnly = true)
    public List<EvidenceDocumentDto> listDocuments(AuthenticatedUser user, String recordId) {
        List<EvidenceDocument> docs;
        if (recordId != null) {
            RecordEntity rec = recordService.load(user, recordId);
            checker.require(user, rec, PermissionAction.VIEW, "VIEW_DOCUMENT", "record", recordId);
            docs = documents.findByRecordId(recordId);
        } else if (user.isOwner()) {
            docs = documents.findByFamilyId(user.familyId());
        } else {
            List<String> ids = checker.visibleRecordIds(user);
            docs = ids.isEmpty() ? List.of() : documents.findByRecordIdIn(ids);
        }
        return docs.stream().map(EvidenceDocumentDto::from).toList();
    }

    @CacheEvict(value = {"readiness", "recordList"}, allEntries = true)
    public EvidenceDocumentDto uploadDocument(AuthenticatedUser user, String recordId,
                                              MultipartFile file, String filename, String mimeType,
                                              Long sizeBytes, LocalDate expiryDate) {
        RecordEntity rec = recordService.load(user, recordId);
        checker.require(user, rec, PermissionAction.UPLOAD, "UPLOAD_DOCUMENT", "record", recordId);
        if (file == null || file.isEmpty()) throw ApiException.badRequest("No file uploaded.");
        if (file.getSize() > MAX_BYTES) throw ApiException.badRequest("File is larger than 10 MB.");
        String type = file.getContentType();
        if (type == null || !ALLOWED_TYPES.contains(type)) {
            throw ApiException.badRequest("File type not allowed: " + type);
        }
        String storedName = storage.store(file);
        String name = filename != null && !filename.isBlank() ? filename : file.getOriginalFilename();
        EvidenceDocument doc = documents.save(EvidenceDocument.builder()
                .recordId(recordId)
                .filename(name)
                .mimeType(mimeType != null ? mimeType : type)
                .sizeBytes(sizeBytes != null ? sizeBytes : file.getSize())
                .uploadedBy(user.userId())
                .expiryDate(expiryDate)
                .storedName(storedName)
                .build());
        if (rec.getStatus() == RecordStatus.NEEDS_EVIDENCE) {
            rec.setStatus(RecordStatus.REVIEW_NEEDED);
        }
        audit.allowed(user, "UPLOAD_DOCUMENT", "document", doc.getId(), doc.getFilename(), null);
        return EvidenceDocumentDto.from(doc);
    }

    @Transactional(readOnly = true)
    public EvidenceDocumentDto getDocument(AuthenticatedUser user, String id) {
        EvidenceDocument doc = load(user, id);
        return EvidenceDocumentDto.from(doc);
    }

    /** Streams the file after the DOWNLOAD check. Denials are audited. */
    @Transactional(readOnly = true)
    public Download downloadDocument(AuthenticatedUser user, String id) {
        EvidenceDocument doc = documents.findById(id)
                .orElseThrow(() -> ApiException.notFound("Document"));
        RecordEntity rec = recordService.load(user, doc.getRecordId());
        checker.require(user, rec, PermissionAction.DOWNLOAD, "DOWNLOAD_DOCUMENT", "document", id);
        audit.allowed(user, "DOWNLOAD_DOCUMENT", "document", id, doc.getFilename(), null);
        try {
            var path = storage.load(doc.getStoredName());
            Resource resource = new InputStreamResource(Files.newInputStream(path));
            return new Download(resource, doc.getFilename(), doc.getMimeType());
        } catch (IOException e) {
            throw ApiException.notFound("Document file");
        }
    }

    @CacheEvict(value = {"readiness", "recordList"}, allEntries = true)
    public void deleteDocument(AuthenticatedUser user, String id) {
        EvidenceDocument doc = documents.findById(id)
                .orElseThrow(() -> ApiException.notFound("Document"));
        RecordEntity rec = recordService.load(user, doc.getRecordId());
        checker.require(user, rec, PermissionAction.EDIT, "DELETE_DOCUMENT", "document", id);
        storage.delete(doc.getStoredName());
        documents.delete(doc);
        audit.allowed(user, "DELETE_DOCUMENT", "document", id, doc.getFilename(), null);
    }

    /** Loads a document the caller may VIEW (metadata read). */
    private EvidenceDocument load(AuthenticatedUser user, String id) {
        EvidenceDocument doc = documents.findById(id)
                .orElseThrow(() -> ApiException.notFound("Document"));
        RecordEntity rec = recordService.load(user, doc.getRecordId());
        checker.require(user, rec, PermissionAction.VIEW, "VIEW_DOCUMENT", "document", id);
        return doc;
    }

    public record Download(Resource resource, String filename, String mimeType) {
        public MediaType mediaType() {
            try {
                return MediaType.parseMediaType(mimeType);
            } catch (Exception e) {
                return MediaType.APPLICATION_OCTET_STREAM;
            }
        }
    }
}
