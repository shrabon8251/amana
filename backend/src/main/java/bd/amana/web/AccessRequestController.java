package bd.amana.web;

import bd.amana.dto.ApiDtos.AccessRequestDto;
import bd.amana.dto.RequestDtos.ReviewAccessRequestRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.AccessRequestService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/access-requests")
@RequiredArgsConstructor
public class AccessRequestController {

    private final AccessRequestService accessRequestService;

    @GetMapping
    List<AccessRequestDto> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return accessRequestService.listAccessRequests(user);
    }

    record RequestAccessBody(@NotBlank String recordId, @NotBlank String reason) {
    }

    @PostMapping
    ResponseEntity<AccessRequestDto> request(@AuthenticationPrincipal AuthenticatedUser user,
                                             @Valid @RequestBody RequestAccessBody body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                accessRequestService.requestAccess(user, body.recordId(), body.reason()));
    }

    @PostMapping("/{id}/review")
    AccessRequestDto review(@AuthenticationPrincipal AuthenticatedUser user,
                            @PathVariable String id,
                            @Valid @RequestBody ReviewAccessRequestRequest req) {
        return accessRequestService.reviewAccessRequest(user, id, req);
    }
}
