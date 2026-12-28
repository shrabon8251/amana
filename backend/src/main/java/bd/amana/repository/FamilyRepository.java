package bd.amana.repository;

import bd.amana.domain.Family;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FamilyRepository extends JpaRepository<Family, String> {
    Optional<Family> findByOwnerId(String ownerId);
}
