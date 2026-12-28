package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.AppNotification;
import bd.amana.domain.EmergencyContact;
import bd.amana.domain.FamilyMember;
import bd.amana.domain.Invitation;
import bd.amana.domain.Role;
import bd.amana.dto.ApiDtos.EmergencyContactDto;
import bd.amana.dto.ApiDtos.FamilyMemberDto;
import bd.amana.dto.ApiDtos.InvitationDto;
import bd.amana.dto.RequestDtos.EmergencyContactRequest;
import bd.amana.dto.RequestDtos.InviteRequest;
import bd.amana.repository.EmergencyContactRepository;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.InvitationRepository;
import bd.amana.repository.PermissionRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/** Family members, invitations, emergency contacts. */
@Service
@RequiredArgsConstructor
@Transactional
public class FamilyService {

    private final FamilyMemberRepository members;
    private final InvitationRepository invitations;
    private final EmergencyContactRepository contacts;
    private final PermissionRepository permissions;
    private final AuditService audit;

    private String familyId(AuthenticatedUser user) {
        if (user.familyId() == null) throw ApiException.forbidden("No family yet.");
        return user.familyId();
    }

    private void requireOwner(AuthenticatedUser user) {
        if (!user.isOwner()) throw ApiException.forbidden("Only the owner can do this.");
    }

    @Cacheable(value = "family", key = "#user.familyId")
    @Transactional(readOnly = true)
    public List<FamilyMemberDto> listFamily(AuthenticatedUser user) {
        return members.findByFamilyIdOrderByInvitedAtAsc(familyId(user))
                .stream().map(FamilyMemberDto::from).toList();
    }

    public InvitationDto inviteMember(AuthenticatedUser user, InviteRequest req) {
        requireOwner(user);
        if (req.role() != Role.FAMILY && req.role() != Role.EMERGENCY) {
            throw ApiException.badRequest("Invitations are for FAMILY or EMERGENCY roles only.");
        }
        var inv = invitations.save(Invitation.builder()
                .familyId(familyId(user)).email(req.email()).name(req.name())
                .relationship(req.relationship()).role(req.role())
                .invitedBy(user.userId()).build());
        audit.info(user, "INVITE_MEMBER", "invitation", inv.getId(), inv.getName(), null);
        return InvitationDto.from(inv);
    }

    @Transactional(readOnly = true)
    public List<InvitationDto> listInvitations(AuthenticatedUser user) {
        // Owners see all; anyone else sees only invitations addressed to them.
        List<Invitation> list = user.isOwner()
                ? invitations.findByFamilyIdOrderByInvitedAtDesc(familyId(user))
                : invitations.findByFamilyIdAndEmail(familyId(user), user.email());
        return list.stream().map(InvitationDto::from).toList();
    }

    @CacheEvict(value = "family", allEntries = true)
    public InvitationDto respondInvitation(AuthenticatedUser user, String id, boolean accept) {
        var inv = invitations.findById(id).orElseThrow(() -> ApiException.notFound("Invitation"));
        boolean mine = inv.getEmail().equalsIgnoreCase(user.email());
        boolean ownersFamily = user.familyId() != null && user.familyId().equals(inv.getFamilyId());
        if (!mine && !ownersFamily) throw ApiException.notFound("Invitation");
        inv.setStatus(accept ? Invitation.Status.ACCEPTED : Invitation.Status.REJECTED);
        invitations.save(inv);
        if (accept) {
            members.findByFamilyIdAndEmail(inv.getFamilyId(), inv.getEmail())
                    .ifPresentOrElse(
                            m -> {
                                if (mine) m.setUserId(user.userId());
                                m.setStatus(FamilyMember.Status.ACTIVE);
                                members.save(m);
                            },
                            () -> members.save(FamilyMember.builder()
                                    .familyId(inv.getFamilyId())
                                    .userId(mine ? user.userId() : null)
                                    .name(inv.getName()).email(inv.getEmail())
                                    .relationship(inv.getRelationship()).role(inv.getRole())
                                    .status(FamilyMember.Status.ACTIVE).build()));
        }
        audit.info(user, "RESPOND_INVITATION", "invitation", id, inv.getName(),
                accept ? "Accepted" : "Rejected");
        return InvitationDto.from(inv);
    }

    @CacheEvict(value = {"family", "permissions", "recordList", "readiness"}, allEntries = true)
    public void removeMember(AuthenticatedUser user, String memberId) {
        requireOwner(user);
        var member = members.findByIdAndFamilyId(memberId, familyId(user))
                .orElseThrow(() -> ApiException.notFound("Member"));
        member.setStatus(FamilyMember.Status.REMOVED);
        members.save(member);
        // Removal revokes access immediately — no stale grants survive.
        permissions.findByMemberId(memberId).stream()
                .filter(p -> p.getRevokedAt() == null)
                .forEach(p -> {
                    p.setRevokedAt(Instant.now());
                    permissions.save(p);
                });
        audit.allowed(user, "REMOVE_MEMBER", "member", memberId, member.getName(), null);
    }

    @Transactional(readOnly = true)
    public List<EmergencyContactDto> listEmergencyContacts(AuthenticatedUser user) {
        return contacts.findByFamilyId(familyId(user))
                .stream().map(EmergencyContactDto::from).toList();
    }

    public EmergencyContactDto addEmergencyContact(AuthenticatedUser user, EmergencyContactRequest req) {
        requireOwner(user);
        var contact = contacts.save(EmergencyContact.builder()
                .familyId(familyId(user)).name(req.name()).phone(req.phone())
                .email(req.email()).relationship(req.relationship())
                .notifyConsent(true).build());
        audit.info(user, "ADD_EMERGENCY_CONTACT", "contact", contact.getId(), contact.getName(), null);
        return EmergencyContactDto.from(contact);
    }
}
