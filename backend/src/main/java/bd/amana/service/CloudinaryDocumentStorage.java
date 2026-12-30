package bd.amana.service;

import bd.amana.ApiException;
import com.cloudinary.Cloudinary;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@Service
@Profile("production")
class CloudinaryDocumentStorage implements DocumentStorage {
    private static final Logger LOG = LoggerFactory.getLogger(CloudinaryDocumentStorage.class);
    private static final int MAX_BYTES = 10 * 1024 * 1024;
    private static final String AUTHENTICATED = "authenticated";
    private final Cloudinary cloudinary;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    CloudinaryDocumentStorage(@Value("${CLOUDINARY_CLOUD_NAME}") String cloudName,
                              @Value("${CLOUDINARY_API_KEY}") String key,
                              @Value("${CLOUDINARY_API_SECRET}") String secret) {
        if (cloudName.isBlank() || key.isBlank() || secret.isBlank()) {
            throw new IllegalArgumentException("Cloudinary configuration is required in production.");
        }
        cloudinary = new Cloudinary(Map.of("cloud_name", cloudName, "api_key", key,
                "api_secret", secret, "secure", true));
    }

    @Override
    public String store(MultipartFile file) {
        String id = "amana-vault/" + UUID.randomUUID() + FileStorageService.extensionOf(file.getOriginalFilename());
        try {
            cloudinary.uploader().upload(file.getBytes(), Map.of("public_id", id,
                    "resource_type", "raw", "type", AUTHENTICATED, "overwrite", false));
            return id;
        } catch (IOException | RuntimeException e) {
            throw unavailable();
        }
    }

    @Override
    public Resource load(String storedName) {
        String url = cloudinary.url().resourceType("raw").type(AUTHENTICATED)
                .signed(true).generate(storedName);
        var request = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(15)).GET().build();
        try {
            var response = http.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (var stream = response.body()) {
                if (response.statusCode() == 404) throw ApiException.notFound("Document file");
                if (response.statusCode() != 200) throw unavailable();
                byte[] bytes = stream.readNBytes(MAX_BYTES + 1);
                if (bytes.length > MAX_BYTES) throw unavailable();
                return new ByteArrayResource(bytes);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (IOException e) {
            throw unavailable();
        }
    }

    @Override
    public void delete(String storedName) {
        try {
            cloudinary.uploader().destroy(storedName, Map.of("resource_type", "raw", "type", AUTHENTICATED));
        } catch (IOException | RuntimeException e) {
            // As with the local store, removal is best effort. The remaining object is private.
            LOG.warn("Could not remove a private vault object.");
        }
    }

    private ApiException unavailable() {
        return new ApiException(503, "Document storage is temporarily unavailable.");
    }
}
