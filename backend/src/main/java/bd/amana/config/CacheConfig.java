package bd.amana.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCache;
import org.springframework.cache.support.SimpleCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.concurrent.TimeUnit;

/** In-memory cache (Caffeine) — no Redis needed for the laptop demo.
 *
 *  <p>Cache keys ALWAYS include the caller (user or family id). A permission-
 *  filtered list for one member must never be served to another member.
 *  Writes evict the affected caches (see the @CacheEvict annotations on the
 *  services); at this scale evicting all entries of a cache on a write is
 *  cheaper than tracking per-key invalidation, and it can never serve stale
 *  permission data.
 *
 *  <p>TTL is per cache: readiness / lists 5 min, permissions / family 10 min. */
@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    CacheManager cacheManager() {
        SimpleCacheManager manager = new SimpleCacheManager();
        manager.setCaches(List.of(
                cache("readiness", 5),
                cache("recordList", 5),
                cache("record", 5),
                cache("permissions", 10),
                cache("family", 10)));
        return manager;
    }

    private static CaffeineCache cache(String name, int ttlMinutes) {
        return new CaffeineCache(name, Caffeine.newBuilder()
                .maximumSize(500)
                .expireAfterWrite(ttlMinutes, TimeUnit.MINUTES)
                .build());
    }
}
