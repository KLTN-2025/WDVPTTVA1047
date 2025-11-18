package com.finalproject.cinema.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finalproject.cinema.dto.ai.ChatMessage;
import com.finalproject.cinema.dto.ai.ChatRequest;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class AiService {
    private final AiKeyStore aiKeyStore;
    private static final int MAX_RETRIES = 3;
    private static final long INITIAL_RETRY_DELAY_MS = 1000; // 1 giây

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    public AiService(AiKeyStore aiKeyStore) {
        this.aiKeyStore = aiKeyStore;
    }

    public ResponseEntity<String> chat(ChatRequest request) throws Exception {
        String openAiKey = aiKeyStore.getKey();
        if (openAiKey == null || openAiKey.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("OPENAI_API_KEY chưa được cấu hình ở backend.");
        }

        String url = "https://api.openai.com/v1/chat/completions";

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-4o-mini"); // model nhẹ, giá rẻ, còn hoạt động
        body.put("temperature", 0.2);

        List<Map<String, String>> messages = new ArrayList<>();
        for (ChatMessage m : request.getMessages()) {
            Map<String, String> mm = new HashMap<>();
            mm.put("role", m.getRole());
            mm.put("content", m.getContent());
            messages.add(mm);
        }
        body.put("messages", messages);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(openAiKey);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        
        // Thử gọi API với retry logic
        return executeWithRetry(url, entity);
    }

    private ResponseEntity<String> executeWithRetry(String url, HttpEntity<Map<String, Object>> entity) {
        int attempt = 0;
        Exception lastException = null;

        while (attempt < MAX_RETRIES) {
            try {
                ResponseEntity<String> res = restTemplate.postForEntity(url, entity, String.class);
                
                if (res.getStatusCode().is2xxSuccessful()) {
                    // Thành công - trích xuất nội dung
                    try {
                        JsonNode root = objectMapper.readTree(res.getBody());
                        String content = Optional.ofNullable(root.path("choices").get(0))
                                .map(n -> n.path("message").path("content").asText())
                                .orElse("Xin lỗi, mình chưa có câu trả lời.");
                        return ResponseEntity.ok(content);
                    } catch (Exception e) {
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body("Lỗi khi xử lý phản hồi từ AI: " + e.getMessage());
                    }
                } else {
                    // Xử lý lỗi HTTP
                    return handleErrorResponse(res);
                }
            } catch (HttpClientErrorException e) {
                // Lỗi 4xx - kiểm tra xem có phải lỗi 429 (rate limit) không
                if (e.getStatusCode().value() == 429) {
                    String errorBody = e.getResponseBodyAsString();
                    String errorType = extractErrorType(errorBody);
                    
                    // Nếu là lỗi quota (insufficient_quota), không retry
                    if ("insufficient_quota".equals(errorType)) {
                        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                                .body("Lỗi: Bạn đã vượt quá hạn mức sử dụng OpenAI API.\n\n" +
                                      "🔗 Kiểm tra và quản lý:\n" +
                                      "• Hạn mức sử dụng: https://platform.openai.com/usage\n" +
                                      "• Thanh toán & Billing: https://platform.openai.com/account/billing\n" +
                                      "• Nâng cấp gói: https://platform.openai.com/account/billing/overview\n" +
                                      "• Dashboard: https://platform.openai.com/\n\n" +
                                      "Vui lòng kiểm tra gói, thanh toán hoặc nâng cấp gói của bạn.");
                    }
                    
                    // Nếu là rate limit thông thường, thử retry
                    if (attempt < MAX_RETRIES - 1) {
                        long delay = INITIAL_RETRY_DELAY_MS * (1L << attempt); // Exponential backoff
                        try {
                            Thread.sleep(delay);
                            attempt++;
                            continue;
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                    .body("Lỗi: Yêu cầu bị gián đoạn.");
                        }
                    } else {
                        // Đã thử hết số lần retry
                        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                                .body("Lỗi: Quá nhiều yêu cầu. Vui lòng thử lại sau vài giây.");
                    }
                } else {
                    // Lỗi 4xx khác - không retry
                    return handleHttpError(e);
                }
            } catch (HttpServerErrorException e) {
                // Lỗi 5xx - có thể retry
                if (attempt < MAX_RETRIES - 1) {
                    long delay = INITIAL_RETRY_DELAY_MS * (1L << attempt);
                    try {
                        Thread.sleep(delay);
                        attempt++;
                        continue;
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body("Lỗi: Yêu cầu bị gián đoạn.");
                    }
                } else {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body("Lỗi: Máy chủ OpenAI tạm thời không khả dụng. Vui lòng thử lại sau.");
                }
            } catch (RestClientException e) {
                lastException = e;
                if (attempt < MAX_RETRIES - 1) {
                    long delay = INITIAL_RETRY_DELAY_MS * (1L << attempt);
                    try {
                        Thread.sleep(delay);
                        attempt++;
                        continue;
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body("Lỗi: Yêu cầu bị gián đoạn.");
                    }
                }
            } catch (Exception e) {
                lastException = e;
                break;
            }
        }

        // Nếu đến đây, đã thử hết hoặc có lỗi không mong đợi
        String errorMsg = lastException != null && lastException.getMessage() != null 
                ? lastException.getMessage() 
                : "Lỗi không xác định khi gọi API OpenAI.";
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Lỗi AI: " + errorMsg);
    }

    private ResponseEntity<String> handleErrorResponse(ResponseEntity<String> res) {
        String bodyText = res.getBody();
        HttpStatusCode statusCode = res.getStatusCode();
        
        try {
            JsonNode err = objectMapper.readTree(bodyText);
            String errMsg = err.path("error").path("message").asText(null);
            String errorType = err.path("error").path("type").asText(null);
            String errorCode = err.path("error").path("code").asText(null);
            
            if (errMsg != null && !errMsg.isBlank()) {
                // Tạo thông báo lỗi thân thiện hơn
                String friendlyMessage = createFriendlyErrorMessage(errMsg, errorType, errorCode, statusCode);
                return ResponseEntity.status(statusCode).body(friendlyMessage);
            }
        } catch (Exception ignore) {
            // Không thể parse JSON, trả về lỗi gốc
        }
        
        return ResponseEntity.status(statusCode)
                .body("Lỗi AI: " + (bodyText != null ? bodyText : "Lỗi không xác định"));
    }

    private ResponseEntity<String> handleHttpError(HttpClientErrorException e) {
        String errorBody = e.getResponseBodyAsString();
        HttpStatusCode statusCode = e.getStatusCode();
        
        try {
            JsonNode err = objectMapper.readTree(errorBody);
            String errMsg = err.path("error").path("message").asText(null);
            String errorType = err.path("error").path("type").asText(null);
            String errorCode = err.path("error").path("code").asText(null);
            
            if (errMsg != null && !errMsg.isBlank()) {
                String friendlyMessage = createFriendlyErrorMessage(errMsg, errorType, errorCode, statusCode);
                return ResponseEntity.status(statusCode).body(friendlyMessage);
            }
        } catch (Exception ignore) {
            // Không thể parse JSON
        }
        
        return ResponseEntity.status(statusCode)
                .body("Lỗi AI: " + (errorBody != null ? errorBody : e.getMessage()));
    }

    private String extractErrorType(String errorBody) {
        try {
            JsonNode err = objectMapper.readTree(errorBody);
            return err.path("error").path("type").asText(null);
        } catch (Exception e) {
            return null;
        }
    }

    private String createFriendlyErrorMessage(String originalMessage, String errorType, String errorCode, HttpStatusCode statusCode) {
        // Tạo thông báo lỗi thân thiện bằng tiếng Việt
        int statusValue = statusCode.value();
        
        if ("insufficient_quota".equals(errorType) || "insufficient_quota".equals(errorCode)) {
            return "Lỗi: Bạn đã vượt quá hạn mức sử dụng OpenAI API.\n\n" +
                   "🔗 Kiểm tra và quản lý:\n" +
                   "• Hạn mức sử dụng: https://platform.openai.com/usage\n" +
                   "• Thanh toán & Billing: https://platform.openai.com/account/billing\n" +
                   "• Nâng cấp gói: https://platform.openai.com/account/billing/overview\n" +
                   "• Dashboard: https://platform.openai.com/\n\n" +
                   "Vui lòng kiểm tra gói, thanh toán hoặc nâng cấp gói của bạn.\n" +
                   "Chi tiết: " + originalMessage;
        }
        
        if (statusValue == 429) {
            return "Lỗi: Quá nhiều yêu cầu. Vui lòng đợi vài giây rồi thử lại. " +
                   "Chi tiết: " + originalMessage;
        }
        
        if (statusValue == 401) {
            return "Lỗi: API key không hợp lệ hoặc đã hết hạn.\n\n" +
                   "🔗 Kiểm tra API key:\n" +
                   "• Quản lý API keys: https://platform.openai.com/api-keys\n" +
                   "• Tạo API key mới: https://platform.openai.com/api-keys\n" +
                   "• Tài khoản: https://platform.openai.com/account\n\n" +
                   "Vui lòng kiểm tra lại cấu hình API key trong phần cài đặt admin.\n" +
                   "Chi tiết: " + originalMessage;
        }
        
        // Trả về thông báo gốc với prefix
        return "Lỗi AI: " + originalMessage;
    }
}


