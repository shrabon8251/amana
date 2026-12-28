package bd.amana.web;

import bd.amana.dto.ApiDtos.AppNotificationDto;
import bd.amana.dto.ApiDtos.AuditEntryDto;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.AuditService;
import bd.amana.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;
    private final NotificationService notificationService;

    @GetMapping("/api/audit")
    List<AuditEntryDto> listAudit(@AuthenticationPrincipal AuthenticatedUser user,
                                  @RequestParam(defaultValue = "100") int limit) {
        return auditService.list(user, limit);
    }

    @GetMapping("/api/notifications")
    List<AppNotificationDto> listNotifications(@AuthenticationPrincipal AuthenticatedUser user) {
        return notificationService.list(user);
    }

    @PostMapping("/api/notifications/{id}/read")
    ResponseEntity<Void> markRead(@AuthenticationPrincipal AuthenticatedUser user,
                                  @PathVariable String id) {
        notificationService.markRead(user, id);
        return ResponseEntity.noContent().build();
    }
}
