/**
 * Calculate time remaining for subscription
 * Returns object with hours or days remaining
 */
export const calculateTimeRemaining = (endDate) => {
  if (!endDate) {
    return null;
  }

  const now = new Date();
  const end = new Date(endDate);
  const diffMs = end - now;

  if (diffMs <= 0) {
    return {
      value: 0,
      unit: 'expired',
      text: 'Đã hết hạn',
    };
  }

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // If less than 1 hour, show warning
  if (diffHours < 1) {
    return {
      value: 0,
      unit: 'warning',
      text: 'Sắp bị khoá',
    };
  }

  // If less than 24 hours, show hours
  if (diffHours < 24) {
    return {
      value: diffHours,
      unit: 'hours',
      text: `Còn ${diffHours} giờ`,
    };
  }

  // Otherwise show days
  return {
    value: diffDays,
    unit: 'days',
    text: `Còn ${diffDays} ngày`,
  };
};

/**
 * Format subscription info with time remaining
 */
export const formatSubscriptionDisplay = (subscription) => {
  if (!subscription?.type) {
    return null;
  }

  const timeRemaining = calculateTimeRemaining(subscription.endDate);
  
  return {
    type: subscription.type === 'trial' ? 'TRIAL' : 'PRO',
    isActive: subscription.isActive,
    isExpired: subscription.isExpired || timeRemaining?.unit === 'expired',
    timeRemaining,
  };
};

/**
 * Get subscription duration text (e.g., "3 Tháng", "Còn 5 ngày")
 */
export const getSubscriptionDuration = (subscription) => {
  if (!subscription?.endDate) return '';
  const timeRemaining = calculateTimeRemaining(subscription.endDate);
  return timeRemaining?.text || '';
};
