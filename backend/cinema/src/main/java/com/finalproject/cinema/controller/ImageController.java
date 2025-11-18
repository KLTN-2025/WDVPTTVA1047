package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.ImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/image")
@RequiredArgsConstructor
public class ImageController {

    private final ImageService imageService;


    @PostMapping(value = "/uploadImage", consumes = {"multipart/form-data"})
    public ResponseEntity<ApiResponse> uploadImage(@RequestPart("file") MultipartFile file,
                                                   @RequestParam(value = "folder", required = false, defaultValue = "uploads") String folder) {
        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("File ảnh không hợp lệ", null));
            }

            String url = imageService.uploadImage(file, folder);
            if (url == null) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(new ApiResponse("Upload ảnh thất bại", null));
            }

            return ResponseEntity.ok(new ApiResponse("Upload ảnh thành công", url));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse(e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi hệ thống: " + e.getMessage(), null));
        }
    }
}
