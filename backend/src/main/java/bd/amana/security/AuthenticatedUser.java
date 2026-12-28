package bd.amana.security;

import bd.amana.domain.Role;

/** The authenticated caller, carried as the SecurityContext principal.
 *  Identity is ALWAYS derived from the verified JWT — never from a
 *  caller-supplied id in the request body (that was the recurring flaw in
 *  the prototype: trusting actorId/memberId from the client). */
public record AuthenticatedUser(String userId, String email, String name, Role role, String familyId) {

    public boolean isOwner() {
        return role == Role.OWNER;
    }
}
