package bd.amana.service;

import bd.amana.ApiException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/** Private local file storage (demo runs on a laptop; no S3 needed).
 *  Files are stored under a generated name — the uploaded filename is never
 *  trusted as a path — and never served from a public URL. */
@Service
@Profile("!production")
public class FileStorageService implements DocumentStorage {

    private final Path root;

    public FileStorageService(@Value("${amana.upload-dir:./uploads}") String dir) {
        this.root = Path.of(dir);
    }

    @PostConstruct
    void init() throws IOException {
        Files.createDirectories(root);
    }

    /** Stores the bytes, returns the generated storage name. */
    public String store(MultipartFile file) {
        String ext = extensionOf(file.getOriginalFilename());
        String storedName = UUID.randomUUID() + ext;
        try {
            Files.copy(file.getInputStream(), root.resolve(storedName));
            return storedName;
        } catch (IOException e) {
            throw ApiException.badRequest("Could not store the uploaded file.");
        }
    }

    /** Resolves a stored name to a path, refusing any traversal attempt. */
    public FileSystemResource load(String storedName) {
        Path path = root.resolve(storedName).normalize();
        if (!path.startsWith(root.normalize())) {
            throw ApiException.badRequest("Invalid file reference.");
        }
        if (!Files.isRegularFile(path)) {
            throw ApiException.notFound("Document file");
        }
        return new FileSystemResource(path);
    }

    public void delete(String storedName) {
        try {
            Files.deleteIfExists(root.resolve(storedName));
        } catch (IOException ignored) {
            // Best effort: the DB row is the source of truth.
        }
    }

    /** ".pdf" etc. — letters/digits only, max 10 chars, no path separators. */
    static String extensionOf(String filename) {
        if (filename == null) return "";
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) return "";
        String ext = filename.substring(dot).toLowerCase();
        return ext.matches("\\.[a-z0-9]{1,10}") ? ext : "";
    }
}
