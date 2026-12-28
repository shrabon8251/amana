package bd.amana.repository;

import bd.amana.domain.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InvitationRepository extends JpaRepository<Invitation, String> {
    List<Invitation> findByFamilyIdOrderByInvitedAtDesc(String familyId);

    Optional<Invitation> findByEmailAndStatus(String email, Invitation.Status status);

    List<Invitation> findByFamilyIdAndEmail(String familyId, String email);

    Optional<Invitation> findByIdAndFamilyId(String id, String familyId);
}
