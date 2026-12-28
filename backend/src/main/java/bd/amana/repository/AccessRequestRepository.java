package bd.amana.repository;

import bd.amana.domain.AccessRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccessRequestRepository extends JpaRepository<AccessRequest, String> {
    List<AccessRequest> findByFamilyIdOrderByCreatedAtDesc(String familyId);

    List<AccessRequest> findByFamilyIdAndRequesterIdOrderByCreatedAtDesc(String familyId, String requesterId);

    Optional<AccessRequest> findByIdAndFamilyId(String id, String familyId);
}
