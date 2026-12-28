package bd.amana.repository;

import bd.amana.domain.AppNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<AppNotification, String> {
    List<AppNotification> findByRecipientIdOrderByCreatedAtDesc(String recipientId);
}
