// Feature flags configuration for Cinema Booking System
const FEATURE_FLAGS = {
  // Authentication features
  ENABLE_LOGIN: true,
  ENABLE_REGISTRATION: true,
  ENABLE_FORGOT_PASSWORD: true,
  ENABLE_CHANGE_PASSWORD: true,
  ENABLE_SOCIAL_LOGIN: true,
  
  // Booking features
  ENABLE_ONLINE_BOOKING: true,
  ENABLE_SEAT_SELECTION: true,
  ENABLE_PAYMENT_ONLINE: true,
  ENABLE_BOOKING_CANCELLATION: true,
  
  // Cinema features
  ENABLE_CINEMA_LOCATIONS: true,
  ENABLE_SHOWTIME_FILTERING: true,
  ENABLE_MOVIE_SEARCH: true,
  ENABLE_MOVIE_RATINGS: true,
  
  // Admin features
  ENABLE_ADMIN_DASHBOARD: true,
  ENABLE_MOVIE_MANAGEMENT: true,
  ENABLE_CINEMA_MANAGEMENT: true,
  ENABLE_BOOKING_MANAGEMENT: true,
  
  // UI features
  ENABLE_DARK_MODE: false,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_ANALYTICS: true,
};

/**
 * Check if a feature is enabled
 * @param {string} featureName - Name of the feature to check
 * @returns {boolean} - True if feature is enabled, false otherwise
 */
export const isFeatureEnabled = (featureName) => {
  return FEATURE_FLAGS[featureName] || false;
};

/**
 * Get all feature flags
 * @returns {Object} - Object containing all feature flags
 */
export const getAllFeatureFlags = () => {
  return { ...FEATURE_FLAGS };
};

/**
 * Update a feature flag (for development/testing purposes)
 * @param {string} featureName - Name of the feature
 * @param {boolean} enabled - Whether the feature should be enabled
 */
export const updateFeatureFlag = (featureName, enabled) => {
  if (FEATURE_FLAGS.hasOwnProperty(featureName)) {
    FEATURE_FLAGS[featureName] = enabled;
  }
};

export default FEATURE_FLAGS;
