package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.dashboard.ChartDataDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.DashboardStatsDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.OnboardingProgressDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.RecentActivityDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.RecentApprovalDTO;
import com.wissen.employee.onboarding.portal.eos.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/analytics")
    public ResponseEntity<List<ChartDataDTO>> getAnalytics(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(dashboardService.getAnalytics(months));
    }

    @GetMapping("/recent-activities")
    public ResponseEntity<List<RecentActivityDTO>> getRecentActivities(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(dashboardService.getRecentActivities(limit));
    }

    @GetMapping("/recent-approvals")
    public ResponseEntity<List<RecentApprovalDTO>> getRecentApprovals(
            @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(dashboardService.getRecentApprovals(limit));
    }

    @GetMapping("/onboarding-progress")
    public ResponseEntity<List<OnboardingProgressDTO>> getOnboardingProgress() {
        return ResponseEntity.ok(dashboardService.getOnboardingProgress());
    }
}
