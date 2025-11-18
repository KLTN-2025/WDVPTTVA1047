/**
 * Utility functions for handling datetime and timezone issues
 */

/**
 * Convert datetime-local input to string for API (LocalDateTime, no offset)
 * Backend nhận kiểu LocalDateTime -> KHÔNG kèm "+07:00".
 * @param {string} datetimeLocal - Value from datetime-local input (YYYY-MM-DDTHH:mm)
 * @returns {string} "YYYY-MM-DDTHH:mm:ss" (no timezone suffix)
 */
export const convertToISOString = (datetimeLocal) => {
  if (!datetimeLocal) return null;

  // Parse the datetime-local input
  // Format: YYYY-MM-DDTHH:mm
  const [datePart, timePart] = datetimeLocal.split("T");
  
  // Ensure timePart has seconds (HH:mm -> HH:mm:00)
  const timeWithSeconds = timePart.includes(":") 
    ? (timePart.split(":").length === 2 ? timePart + ":00" : timePart)
    : "00:00:00";

  // Trả về chuỗi LocalDateTime chuẩn (không offset) để Spring parse vào LocalDateTime
  const localDateTimeString = `${datePart}T${timeWithSeconds}`;

  console.log("Date conversion (LocalDateTime string):", {
    input: datetimeLocal,
    output: localDateTimeString,
  });

  return localDateTimeString;
};

/**
 * Parse date string from API (handles timezone correctly)
 * Backend sends LocalDateTime which may be serialized without timezone info
 * We need to treat it as Vietnam timezone (UTC+7)
 * @param {string} dateString - Date string from API (ISO format or LocalDateTime)
 * @returns {Date} Date object parsed correctly
 */
export const parseDateFromAPI = (dateString) => {
  if (!dateString) return null;

  // Backend Jackson serialize LocalDateTime với format yyyy-MM-dd'T'HH:mm:ss.SSSXXX
  // và timezone Asia/Ho_Chi_Minh, nên sẽ có format: 2025-11-06T19:00:00.000+07:00
  // Hoặc có thể không có milliseconds: 2025-11-06T19:00:00+07:00
  // Hoặc có thể không có timezone: 2025-11-06T19:00:00 (LocalDateTime không có timezone)

  // Nếu đã có timezone info (+07:00, +07, hoặc Z), parse trực tiếp
  if (dateString.includes("+") || dateString.endsWith("Z")) {
    return new Date(dateString);
  }

  // Nếu không có timezone info, backend serialize LocalDateTime như string thuần
  // Ví dụ: "2025-11-06T19:00:00" hoặc "2025-11-06 19:00:00"
  // Trong trường hợp này, treat nó như Vietnam timezone (UTC+7)
  // Vì LocalDateTime trong DB là Vietnam time, không phải UTC

  // Parse format "2025-11-06T19:00:00" hoặc "2025-11-06 19:00:00"
  let match = dateString.match(
    /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?/
  );
  if (match) {
    const [, year, month, day, hours, minutes, seconds] = match;

    // Parse như Vietnam timezone (UTC+7)
    // LocalDateTime từ DB là Vietnam time, nên cần parse như Vietnam timezone
    // Cách đúng: tạo Date object với UTC time tương ứng
    // Vietnam time = UTC time + 7 hours, nên UTC time = Vietnam time - 7 hours

    // Lấy giá trị từ match
    const vietnamYear = parseInt(year);
    const vietnamMonth = parseInt(month) - 1; // JavaScript month is 0-indexed
    const vietnamDay = parseInt(day);
    const vietnamHours = parseInt(hours);
    const vietnamMinutes = parseInt(minutes);
    const vietnamSeconds = parseInt(seconds || 0);

    // Tạo Date object ở Vietnam timezone bằng cách parse như UTC và điều chỉnh
    // Cách 1: Append +07:00 vào string (đơn giản nhất và đúng nhất)
    const cleanDate = dateString.split(".")[0].replace(" ", "T");
    const dateWithTimezone = cleanDate.includes("T")
      ? cleanDate + "+07:00"
      : `${cleanDate.split(" ")[0]}T${
          cleanDate.split(" ")[1] || "00:00:00"
        }+07:00`;

    return new Date(dateWithTimezone);
  }

  // Fallback: parse date only
  const dateOnlyMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    return new Date(dateString + "T00:00:00+07:00");
  }

  // Final fallback: parse với new Date() (có thể sai nếu không có timezone)
  return new Date(dateString);
};

/**
 * Format datetime for display with proper timezone handling
 * @param {string} dateString - Date string from API
 * @returns {string} Formatted datetime for display
 */
export const formatDateTimeForDisplay = (dateString) => {
  if (!dateString) return "N/A";

  const date = parseDateFromAPI(dateString);
  if (!date) return "N/A";

  return date.toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  });
};

/**
 * Format date for display (date only)
 * @param {string} dateString - Date string from API
 * @returns {object} Object with date and time separately
 */
export const formatShowtimeDateTime = (dateString) => {
  if (!dateString) return { date: "N/A", time: "N/A" };

  const date = parseDateFromAPI(dateString);
  if (!date) return { date: "N/A", time: "N/A" };

  const formattedDate = date.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });

  const formattedTime = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  });

  console.log(
    "formatShowtimeDateTime - Input:",
    dateString,
    "-> Date:",
    date.toISOString(),
    "-> Formatted:",
    formattedDate,
    formattedTime
  );

  return {
    date: formattedDate,
    time: formattedTime,
  };
};

/**
 * Get current datetime in local timezone for datetime-local input
 * @returns {string} Current datetime in YYYY-MM-DDTHH:mm format
 */
export const getCurrentDateTimeLocal = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

/**
 * Validate if datetime is in the future
 * @param {string} datetimeLocal - Value from datetime-local input
 * @returns {boolean} True if datetime is in the future
 */
export const isFutureDateTime = (datetimeLocal) => {
  if (!datetimeLocal) return false;

  const inputDate = new Date(datetimeLocal);
  const now = new Date();

  return inputDate > now;
};

/**
 * Get timezone offset in minutes
 * @returns {number} Timezone offset in minutes
 */
export const getTimezoneOffset = () => {
  return new Date().getTimezoneOffset();
};

/**
 * Debug timezone information
 */
export const debugTimezone = () => {
  const now = new Date();
  console.log("Timezone Debug Info:", {
    currentTime: now.toISOString(),
    localTime: now.toLocaleString("vi-VN"),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    offset: now.getTimezoneOffset(),
    utc: now.toUTCString(),
  });
};

/**
 * Test timezone conversion with specific datetime
 * @param {string} testDateTime - Test datetime in YYYY-MM-DDTHH:mm format
 */
export const testTimezoneConversion = (testDateTime) => {
  console.log("=== TIMEZONE CONVERSION TEST ===");

  const input = testDateTime || "2025-01-15T14:30";

  // Test old method (problematic)
  const date1 = new Date(input);
  const iso1 = date1.toISOString();

  // Test new method (fixed)
  const iso2 = convertToISOString(input);
  const date2 = new Date(iso2);

  console.log("Input:", input);
  console.log("Expected: User wants 14:30 Vietnam time");
  console.log("");

  console.log("--- OLD METHOD (PROBLEMATIC) ---");
  console.log("Parsed Date:", date1);
  console.log("ISO String:", iso1);
  console.log("Local Time:", date1.toLocaleString("vi-VN"));
  console.log("UTC Time:", date1.toUTCString());
  console.log("❌ This is WRONG - timezone offset applied incorrectly");
  console.log("");

  console.log("--- NEW METHOD (FIXED) ---");
  console.log("ISO String:", iso2);
  console.log("Parsed Date:", date2);
  console.log("Local Time:", date2.toLocaleString("vi-VN"));
  console.log("UTC Time:", date2.toUTCString());
  console.log("✅ This should be CORRECT - 14:30 Vietnam = 07:30 UTC");
  console.log("");

  console.log("Timezone Offset:", new Date().getTimezoneOffset(), "minutes");
  console.log("Timezone:", Intl.DateTimeFormat().resolvedOptions().timeZone);
  console.log("Vietnam is UTC+7, so 14:30 Vietnam = 07:30 UTC");

  console.log("=== END TEST ===");
};
