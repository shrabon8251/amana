package bd.amana.repository;

import bd.amana.domain.AiConversation;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AiConversationRepository extends JpaRepository<AiConversation, String> {
    /** Conversations + messages in ONE query (no N+1 on messages). */
    @EntityGraph(attributePaths = "messages")
    List<AiConversation> findByUserIdOrderByUpdatedAtDesc(String userId);

    /** Conversation + messages in ONE query (no N+1 on messages). */
    @EntityGraph(attributePaths = "messages")
    Optional<AiConversation> findWithMessagesByIdAndUserId(String id, String userId);
}
