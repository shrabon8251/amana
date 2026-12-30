package bd.amana.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

interface DocumentStorage {
    String store(MultipartFile file);
    Resource load(String storedName);
    void delete(String storedName);
}
