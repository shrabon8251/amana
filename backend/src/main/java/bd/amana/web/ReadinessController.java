package bd.amana.web;

import bd.amana.dto.ApiDtos.ReadinessResultDto;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.ReadinessService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/readiness")
@RequiredArgsConstructor
public class ReadinessController {

    private final ReadinessService readinessService;

    @GetMapping
    ReadinessResultDto get(@AuthenticationPrincipal AuthenticatedUser user) {
        return readinessService.getReadiness(user);
    }
}
