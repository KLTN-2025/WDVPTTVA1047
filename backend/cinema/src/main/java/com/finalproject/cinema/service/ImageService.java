package com.finalproject.cinema.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
public class ImageService {
    private final Cloudinary cloudinary;

    @Value("${cloudinary.upload.chunk-size:6000000}")
    private int chunkSize;

    @Value("${cloudinary.upload.timeout:60000}")
    private int timeout;

    @Value("${cloudinary.upload.max-size-mb:200}")
    private int maxSizeMb;

    public ImageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    /**
     * Upload ảnh với hỗ trợ file rất lớn bằng uploadLarge (streaming + chunk).
     */
    public String uploadImage(MultipartFile file, String folder) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IOException("File không hợp lệ hoặc rỗng.");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IOException("File không phải là ảnh hợp lệ.");
        }

        // Giới hạn dung lượng có thể cấu hình (mặc định 200MB)
        long maxBytes = (long) maxSizeMb * 1024 * 1024;
        if (file.getSize() > maxBytes) {
            throw new IOException("File quá lớn. Giới hạn tối đa " + maxSizeMb + "MB.");
        }

        @SuppressWarnings("rawtypes")
        List<Transformation> eager = Arrays.asList(
                new Transformation()
                        .crop("fill")
                        .width(800)
                        .height(800)
        );

        @SuppressWarnings("unchecked")
        Map<String, Object> uploadOptions = ObjectUtils.asMap(
                "folder", folder,
                "resource_type", "image",
                "chunk_size", chunkSize,
                "timeout", timeout,
                "eager", eager,
                "eager_async", Boolean.TRUE
        );

        @SuppressWarnings("unchecked")
        Map<String, Object> uploadResult;
        try (InputStream in = file.getInputStream()) {
            // Dùng uploadLarge cho tệp lớn để ổn định hơn
            uploadResult = (Map<String, Object>) cloudinary.uploader().uploadLarge(in, uploadOptions);
        }

        Object url = uploadResult.get("secure_url");
        return url != null ? url.toString() : null;
    }

}
