package bd.amana.web;

import bd.amana.dto.ApiDtos.PermissionDto;
import bd.amana.dto.RequestDtos.GrantPermissionRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.PermissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    @GetMapping
    List<PermissionDto> list(@AuthenticationPrincipal AuthenticatedUser user,
                             @RequestParam(required = false) String recordId) {
        return permissionService.listPermissions(user, recordId);
    }

    @PostMapping
    ResponseEntity<PermissionDto> grant(@AuthenticationPrincipal AuthenticatedUser user,
                                        @Valid @RequestBody GrantPermissionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(permissionService.grantPermission(user, req));
    }

    @PostMapping("/{id}/revoke")
    PermissionDto revoke(@AuthenticationPrincipal AuthenticatedUser user,
                         @PathVariable String id) {
        return permissionService.revokePermission(user, id);
    }
}
