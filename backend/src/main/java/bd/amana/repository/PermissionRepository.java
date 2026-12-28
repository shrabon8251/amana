package bd.amana.repository;

import bd.amana.domain.Permission;
import bd.amana.domain.PermissionAction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface PermissionRepository extends JpaRepository<Permission, String> {
    List<Permission> findByRecordId(String recordId);

    @Query("SELECT p FROM Permission p WHERE p.recordId IN "
            + "(SELECT r.id FROM RecordEntity r WHERE r.familyId = :familyId)")
    List<Permission> findByFamilyId(@Param("familyId") String familyId);

    List<Permission> findByMemberId(String memberId);

    List<Permission> findByRecordIdAndMemberIdAndRevokedAtIsNull(String recordId, String memberId);

    /** Live grant check — ONE query, no loading the grant rows. */
    @Query("SELECT CASE WHEN COUNT(p) > 0 THEN TRUE ELSE FALSE END FROM Permission p "
            + "WHERE p.recordId = :recordId AND p.memberId = :memberId "
            + "AND p.revokedAt IS NULL "
            + "AND (p.expiresAt IS NULL OR p.expiresAt >= :today) "
            + "AND :action MEMBER OF p.actions")
    boolean hasLiveGrant(@Param("recordId") String recordId,
                         @Param("memberId") String memberId,
                         @Param("action") PermissionAction action,
                         @Param("today") LocalDate today);

    /** All record ids the member may VIEW right now — ONE query. */
    @Query("SELECT DISTINCT p.recordId FROM Permission p "
            + "WHERE p.memberId = :memberId AND p.revokedAt IS NULL "
            + "AND (p.expiresAt IS NULL OR p.expiresAt >= :today) "
            + "AND :action MEMBER OF p.actions")
    List<String> findLiveRecordIds(@Param("memberId") String memberId,
                                   @Param("action") PermissionAction action,
                                   @Param("today") LocalDate today);

    /** Records of a family that have at least one non-revoked grant (readiness). */
    @Query("SELECT COUNT(DISTINCT p.recordId) FROM Permission p WHERE p.revokedAt IS NULL "
            + "AND p.recordId IN (SELECT r.id FROM RecordEntity r WHERE r.familyId = :familyId)")
    long countRecordsWithGrant(@Param("familyId") String familyId);
}
