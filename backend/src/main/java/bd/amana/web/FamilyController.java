package bd.amana.web;

import bd.amana.dto.ApiDtos.EmergencyContactDto;
import bd.amana.dto.ApiDtos.FamilyMemberDto;
import bd.amana.dto.ApiDtos.InvitationDto;
import bd.amana.dto.RequestDtos.EmergencyContactRequest;
import bd.amana.dto.RequestDtos.InviteRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.FamilyService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/family")
@RequiredArgsConstructor
public class FamilyController {

    private final FamilyService familyService;

    @GetMapping
    List<FamilyMemberDto> listFamily(@AuthenticationPrincipal AuthenticatedUser user) {
        return familyService.listFamily(user);
    }

    @PostMapping("/invitations")
    ResponseEntity<InvitationDto> invite(@AuthenticationPrincipal AuthenticatedUser user,
                                         @Valid @RequestBody InviteRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(familyService.inviteMember(user, req));
    }

    @GetMapping("/invitations")
    List<InvitationDto> listInvitations(@AuthenticationPrincipal AuthenticatedUser user) {
        return familyService.listInvitations(user);
    }

    record RespondRequest(@NotNull Boolean accept) {
    }

    @PostMapping("/invitations/{id}/respond")
    InvitationDto respond(@AuthenticationPrincipal AuthenticatedUser user,
                          @PathVariable String id,
                          @Valid @RequestBody RespondRequest req) {
        return familyService.respondInvitation(user, id, Boolean.TRUE.equals(req.accept()));
    }

    @DeleteMapping("/members/{id}")
    ResponseEntity<Void> removeMember(@AuthenticationPrincipal AuthenticatedUser user,
                                      @PathVariable String id) {
        familyService.removeMember(user, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/emergency-contacts")
    List<EmergencyContactDto> listEmergencyContacts(@AuthenticationPrincipal AuthenticatedUser user) {
        return familyService.listEmergencyContacts(user);
    }

    @PostMapping("/emergency-contacts")
    ResponseEntity<EmergencyContactDto> addEmergencyContact(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody EmergencyContactRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(familyService.addEmergencyContact(user, req));
    }
}
