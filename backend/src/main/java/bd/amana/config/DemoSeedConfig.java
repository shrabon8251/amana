package bd.amana.config;

import bd.amana.domain.Family;
import bd.amana.domain.FamilyMember;
import bd.amana.domain.Role;
import bd.amana.domain.User;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.FamilyRepository;
import bd.amana.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Local-testing seed, OFF by default. Set AMANA_SEED_DEMO=true once to
 *  create a demo owner account with an empty family:
 *  demo@amana.local / Demo1234! — then turn the flag off again. */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class DemoSeedConfig {

    private final UserRepository users;
    private final FamilyRepository families;
    private final FamilyMemberRepository members;
    private final PasswordEncoder passwordEncoder;

    @Bean
    @ConditionalOnProperty(name = "amana.seed-demo", havingValue = "true")
    CommandLineRunner seedDemoAccount() {
        return args -> {
            if (users.existsByEmail("demo@amana.local")) {
                log.info("Demo account already exists, skipping seed.");
                return;
            }
            User user = users.save(User.builder()
                    .name("Demo Owner").email("demo@amana.local")
                    .passwordHash(passwordEncoder.encode("Demo1234!"))
                    .role(Role.OWNER).build());
            Family family = families.save(Family.builder()
                    .ownerId(user.getId()).name("Demo Family").build());
            user.setFamilyId(family.getId());
            users.save(user);
            members.save(FamilyMember.builder()
                    .familyId(family.getId()).userId(user.getId())
                    .name("Demo Owner").email("demo@amana.local")
                    .relationship("Self").role(Role.OWNER)
                    .status(FamilyMember.Status.ACTIVE).build());
            log.warn("Seeded demo account: demo@amana.local / Demo1234! (local testing only)");
        };
    }
}
