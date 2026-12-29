package bd.amana.dto;

import bd.amana.domain.AccessRequest;
import bd.amana.domain.ActionTask;
import bd.amana.domain.AiConversation;
import bd.amana.domain.AiMessage;
import bd.amana.domain.AppNotification;
import bd.amana.domain.AuditEntry;
import bd.amana.domain.CheckIn;
import bd.amana.domain.EmergencyContact;
import bd.amana.domain.EvidenceDocument;
import bd.amana.domain.FamilyMember;
import bd.amana.domain.Invitation;
import bd.amana.domain.Permission;
import bd.amana.domain.PermissionAction;
import bd.amana.domain.RecordCategory;
import bd.amana.domain.RecordEntity;
import bd.amana.domain.RecordStatus;
import bd.amana.domain.Role;
import bd.amana.domain.User;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/** Response shapes — one record per type in frontend/src/lib/types.ts.
 *  Field names are camelCase on purpose: Jackson serialises them exactly
 *  as the frontend expects. */
public final class ApiDtos {

    private ApiDtos() {
    }

    public record UserDto(String id, String name, String email, String phone,
                          Role role, String language, Instant createdAt) {
        public static UserDto from(User u) {
            return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getPhone(),
                    u.getRole(), u.getLanguage(), u.getCreatedAt());
        }
    }

    public record AuthResponseDto(UserDto user, String token) {
    }

    public record FamilyMemberDto(String id, String userId, String name, String email,
                                  String relationship, Role role, String status,
                                  Instant invitedAt) {
        public static FamilyMemberDto from(FamilyMember m) {
            return new FamilyMemberDto(m.getId(), m.getUserId(), m.getName(), m.getEmail(),
                    m.getRelationship(), m.getRole(), m.getStatus().name(), m.getInvitedAt());
        }
    }

    public record InvitationDto(String id, String email, String name, String relationship,
                                Role role, String status, String invitedBy, Instant invitedAt) {
        public static InvitationDto from(Invitation i) {
            return new InvitationDto(i.getId(), i.getEmail(), i.getName(), i.getRelationship(),
                    i.getRole(), i.getStatus().name(), i.getInvitedBy(), i.getInvitedAt());
        }
    }

    public record EmergencyContactDto(String id, String name, String phone, String email,
                                      String relationship, boolean notifyConsent) {
        public static EmergencyContactDto from(EmergencyContact c) {
            return new EmergencyContactDto(c.getId(), c.getName(), c.getPhone(), c.getEmail(),
                    c.getRelationship(), c.isNotifyConsent());
        }
    }

    public record RecordDto(String id, String familyId, String createdBy, RecordCategory category,
                            String title, String description, String reference, String locationHint,
                            String notes, boolean privateByChoice, RecordStatus status, Instant createdAt, Instant updatedAt) {
        public static RecordDto from(RecordEntity r) {
            return new RecordDto(r.getId(), r.getFamilyId(), r.getCreatedBy(), r.getCategory(),
                    r.getTitle(), r.getDescription(), r.getReference(), r.getLocationHint(),
                    r.getNotes(), r.isPrivateByChoice(), r.getStatus(), r.getCreatedAt(), r.getUpdatedAt());
        }
    }

    public record EvidenceDocumentDto(String id, String recordId, String filename, String mimeType,
                                      long sizeBytes, String uploadedBy, Instant uploadedAt,
                                      LocalDate expiryDate, String reviewStatus,
                                      String downloadUrl) {
        public static EvidenceDocumentDto from(EvidenceDocument d) {
            return new EvidenceDocumentDto(d.getId(), d.getRecordId(), d.getFilename(),
                    d.getMimeType(), d.getSizeBytes(), d.getUploadedBy(), d.getUploadedAt(),
                    d.getExpiryDate(), d.getReviewStatus().name(),
                    "/api/documents/" + d.getId() + "/download");
        }
    }

    public record PermissionDto(String id, String recordId, String memberId, String memberName,
                                Set<PermissionAction> actions, String grantedBy, Instant grantedAt,
                                LocalDate expiresAt, Instant revokedAt) {
        public static PermissionDto from(Permission p) {
            return new PermissionDto(p.getId(), p.getRecordId(), p.getMemberId(), p.getMemberName(),
                    p.getActions(), p.getGrantedBy(), p.getGrantedAt(), p.getExpiresAt(),
                    p.getRevokedAt());
        }
    }

    public record AccessRequestDto(String id, String recordId, String recordTitle,
                                   String requesterId, String requesterName, String reason,
                                   String status, String reviewedBy, Instant reviewedAt,
                                   LocalDate grantExpiresAt, Instant createdAt) {
        public static AccessRequestDto from(AccessRequest r) {
            return new AccessRequestDto(r.getId(), r.getRecordId(), r.getRecordTitle(),
                    r.getRequesterId(), r.getRequesterName(), r.getReason(), r.getStatus().name(),
                    r.getReviewedBy(), r.getReviewedAt(), r.getGrantExpiresAt(), r.getCreatedAt());
        }
    }

    public record ReadinessReasonDto(String code, String messageEn, String messageBn,
                                     String fixTarget, String fixLabelEn, String fixLabelBn) {
    }

    public record ReadinessResultDto(int score, int coverage, int evidence, int contacts,
                                     int accessFreshness, List<ReadinessReasonDto> reasons) {
    }

    public record ScenarioDto(String id, String titleEn, String titleBn,
                              String descriptionEn, String descriptionBn) {
    }

    public record ActionTaskDto(String id, String scenarioId, String titleEn, String titleBn,
                                String detailEn, String detailBn, String assigneeId,
                                String assigneeName, String status, String dueDate, String notes) {
        public static ActionTaskDto from(ActionTask t) {
            return new ActionTaskDto(t.getId(), t.getScenarioId().name(), t.getTitleEn(),
                    t.getTitleBn(), t.getDetailEn(), t.getDetailBn(), t.getAssigneeId(),
                    t.getAssigneeName(), t.getStatus().name(),
                    t.getDueDate() == null ? null : t.getDueDate().toString(), t.getNotes());
        }
    }

    public record ChecklistDto(ScenarioDto scenario, List<ActionTaskDto> tasks, int progress) {
    }

    public record AiSourceDto(String recordId, String recordTitle) {
    }

    public record AiMessageDto(String id, String role, String text, List<AiSourceDto> sources,
                               Instant createdAt) {
        public static AiMessageDto from(AiMessage m) {
            return new AiMessageDto(m.getId(), m.getRole(), m.getText(),
                    m.getSources().stream()
                            .map(s -> new AiSourceDto(s.getRecordId(), s.getRecordTitle()))
                            .toList(),
                    m.getCreatedAt());
        }
    }

    public record AiConversationDto(String id, String title, List<AiMessageDto> messages,
                                    Instant updatedAt) {
        public static AiConversationDto from(AiConversation c) {
            return new AiConversationDto(c.getId(), c.getTitle(),
                    c.getMessages().stream().map(AiMessageDto::from).toList(),
                    c.getUpdatedAt());
        }
    }

    public record AiAnswerDto(String conversationId, String answer, List<AiSourceDto> sources,
                              boolean notFound) {
    }

    public record AuditEntryDto(String id, String actorId, String actorName, String action,
                                String resourceType, String resourceId, String resourceTitle,
                                String outcome, String detail, Instant timestamp) {
        public static AuditEntryDto from(AuditEntry a) {
            return new AuditEntryDto(a.getId(), a.getActorId(), a.getActorName(), a.getAction(),
                    a.getResourceType(), a.getResourceId(), a.getResourceTitle(),
                    a.getOutcome().name(), a.getDetail(), a.getTimestamp());
        }
    }

    public record AppNotificationDto(String id, String kind, String titleEn, String titleBn,
                                     String bodyEn, String bodyBn, boolean read, Instant createdAt,
                                     String linkScreen) {
        public static AppNotificationDto from(AppNotification n) {
            return new AppNotificationDto(n.getId(), n.getKind().name(), n.getTitleEn(),
                    n.getTitleBn(), n.getBodyEn(), n.getBodyBn(), n.isReadFlag(),
                    n.getCreatedAt(), n.getLinkScreen());
        }
    }

    public record CheckInStatusDto(Instant lastCheckInAt, Instant nextReminderAt, String state,
                                   String noteEn, String noteBn) {
    }
}
