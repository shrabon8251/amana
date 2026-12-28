package bd.amana.repository;

import bd.amana.domain.FamilyMember;
import bd.amana.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FamilyMemberRepository extends JpaRepository<FamilyMember, String> {
    List<FamilyMember> findByFamilyIdOrderByInvitedAtAsc(String familyId);

    Optional<FamilyMember> findByFamilyIdAndUserId(String familyId, String userId);

    Optional<FamilyMember> findByFamilyIdAndEmail(String familyId, String email);

    Optional<FamilyMember> findByIdAndFamilyId(String id, String familyId);

    long countByFamilyIdAndRoleAndStatus(String familyId, Role role, FamilyMember.Status status);
}
