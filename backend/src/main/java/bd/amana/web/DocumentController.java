package bd.amana.web;

import bd.amana.dto.ApiDtos.EvidenceDocumentDto;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    @GetMapping("/api/documents")
    List<EvidenceDocumentDto> list(@AuthenticationPrincipal AuthenticatedUser user,
                                   @RequestParam(required = false) String recordId) {
        return documentService.listDocuments(user, recordId);
    }

    @PostMapping("/api/records/{recordId}/documents")
    ResponseEntity<EvidenceDocumentDto> upload(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable String recordId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("filename") String filename,
            @RequestParam("mimeType") String mimeType,
            @RequestParam("sizeBytes") Long sizeBytes,
            @RequestParam(value = "expiryDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate expiryDate) {
        return ResponseEntity.status(HttpStatus.CREATED).body(documentService
                .uploadDocument(user, recordId, file, filename, mimeType, sizeBytes, expiryDate));
    }

    @GetMapping("/api/documents/{id}")
    EvidenceDocumentDto get(@AuthenticationPrincipal AuthenticatedUser user,
                            @PathVariable String id) {
        return documentService.getDocument(user, id);
    }

    @GetMapping("/api/documents/{id}/download")
    ResponseEntity<Resource> download(@AuthenticationPrincipal AuthenticatedUser user,
                                      @PathVariable String id) {
        var download = documentService.downloadDocument(user, id);
        return ResponseEntity.ok()
                .contentType(download.mediaType())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(download.filename(), StandardCharsets.UTF_8)
                                .build().toString())
                .body(download.resource());
    }

    @DeleteMapping("/api/documents/{id}")
    ResponseEntity<Void> delete(@AuthenticationPrincipal AuthenticatedUser user,
                                @PathVariable String id) {
        documentService.deleteDocument(user, id);
        return ResponseEntity.noContent().build();
    }
}
