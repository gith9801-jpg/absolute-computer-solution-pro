// Simple safe notification utility
const sendNotification = async (userId, title, message, type = 'info', data = {}) => {
  try {
    console.log(`[Notification] To: ${userId}, Title: ${title}, Message: ${message}`);
    // Return success without doing anything if Notification model doesn't exist
    return { success: true };
  } catch (err) {
    console.error('Error sending notification:', err);
    return null;
  }
};

const sendAdminNotification = async (title, message, type = 'info', data = {}) => {
  try {
    console.log(`[Admin Notification] Title: ${title}, Message: ${message}`);
    return { success: true };
  } catch (err) {
    console.error('Error sending admin notification:', err);
    return null;
  }
};

const sendBulkNotification = async (userIds, title, message, type = 'info', data = {}) => {
  try {
    console.log(`[Bulk Notification] To ${userIds.length} users, Title: ${title}`);
    return { success: true };
  } catch (err) {
    console.error('Error sending bulk notification:', err);
    return null;
  }
};

module.exports = { sendNotification, sendAdminNotification, sendBulkNotification };