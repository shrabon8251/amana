package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.AppNotification;
import bd.amana.dto.ApiDtos.AppNotificationDto;
import bd.amana.repository.NotificationRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** In-app notifications. A notification is always addressed to ONE user;
 *  listing shows only the caller's own notifications. */
@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notifications;

    public List<AppNotificationDto> list(AuthenticatedUser user) {
        return notifications.findByRecipientIdOrderByCreatedAtDesc(user.userId())
                .stream().map(AppNotificationDto::from).toList();
    }

    public void markRead(AuthenticatedUser user, String id) {
        var n = notifications.findById(id).orElseThrow(() -> ApiException.notFound("Notification"));
        if (!n.getRecipientId().equals(user.userId())) {
            throw ApiException.notFound("Notification");
        }
        n.setReadFlag(true);
        notifications.save(n);
    }

    /** Called by other services when something happens to a user. */
    public void notify(String recipientId, String familyId, AppNotification.Kind kind,
                       String titleEn, String titleBn, String bodyEn, String bodyBn,
                       String linkScreen) {
        notifications.save(AppNotification.builder()
                .familyId(familyId)
                .recipientId(recipientId)
                .kind(kind)
                .titleEn(titleEn)
                .titleBn(titleBn)
                .bodyEn(bodyEn)
                .bodyBn(bodyBn)
                .linkScreen(linkScreen)
                .build());
    }
}
