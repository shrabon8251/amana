package bd.amana.web;

import bd.amana.dto.ApiDtos.CheckInStatusDto;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.CheckInService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/check-in")
@RequiredArgsConstructor
public class CheckInController {

    private final CheckInService checkInService;

    @PostMapping
    CheckInStatusDto checkIn(@AuthenticationPrincipal AuthenticatedUser user) {
        return checkInService.checkIn(user);
    }

    @GetMapping("/status")
    CheckInStatusDto status(@AuthenticationPrincipal AuthenticatedUser user) {
        return checkInService.getStatus(user);
    }
}
