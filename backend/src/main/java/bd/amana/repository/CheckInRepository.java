package bd.amana.repository;

import bd.amana.domain.CheckIn;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CheckInRepository extends JpaRepository<CheckIn, String> {
    Optional<CheckIn> findByFamilyId(String familyId);
}
