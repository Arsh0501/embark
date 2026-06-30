package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.NotificationDTO;

import java.util.List;

public interface NotificationService {

    NotificationDTO createNotification(Long userId, String title, String message, String type);

    /** Send a notification to every ADMIN and HR user (e.g. when an employee performs an action). */
    void notifyAdminsAndHR(String title, String message, String type);

    List<NotificationDTO> getNotificationsForUser(Long userId);

    List<NotificationDTO> getAllNotifications();

    long getUnreadCount(Long userId);

    void markAsRead(Long notificationId);

    void markAllAsRead(Long userId);
}
