package bd.amana.repository;

import bd.amana.domain.AuditEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditRepository extends JpaRepository<AuditEntry, String> {
    Page<AuditEntry> findByFamilyIdOrderByTimestampDesc(String familyId, Pageable pageable);
}
