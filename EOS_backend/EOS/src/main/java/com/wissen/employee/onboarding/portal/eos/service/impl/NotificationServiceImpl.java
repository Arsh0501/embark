package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.dto.NotificationDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Notification;
import com.wissen.employee.onboarding.portal.eos.entity.User;
import com.wissen.employee.onboarding.portal.eos.enums.RoleType;
import com.wissen.employee.onboarding.portal.eos.exception.ResourceNotFoundException;
import com.wissen.employee.onboarding.portal.eos.repository.NotificationRepository;
import com.wissen.employee.onboarding.portal.eos.repository.RoleRepository;
import com.wissen.employee.onboarding.portal.eos.repository.UserRepository;
import com.wissen.employee.onboarding.portal.eos.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    @Override
    public NotificationDTO createNotification(Long userId, String title, String message, String type) {
        Notification notification = Notification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .type(type != null ? type : "INFO")
                .isRead(false)
                .build();
        Notification saved = notificationRepository.save(notification);
        return toDTO(saved);
    }

    @Override
    public void notifyAdminsAndHR(String title, String message, String type) {
        for (RoleType roleType : List.of(RoleType.ADMIN, RoleType.HR)) {
            roleRepository.findByName(roleType).ifPresent(role -> {
                for (User u : userRepository.findByRole(role)) {
                    createNotification(u.getId(), title, message, type);
                }
            });
        }
    }

    @Override
    public List<NotificationDTO> getNotificationsForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Override
    public List<NotificationDTO> getAllNotifications() {
        return notificationRepository.findAllOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Override
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .filter(n -> !n.getIsRead())
                .toList();
        for (Notification n : unread) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(unread);
    }

    private NotificationDTO toDTO(Notification n) {
        return NotificationDTO.builder()
                .id(n.getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .isRead(n.getIsRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
