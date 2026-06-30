package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.dashboard.ChartDataDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.DashboardStatsDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.OnboardingProgressDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.RecentActivityDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.RecentApprovalDTO;

import java.util.List;

public interface DashboardService {
    DashboardStatsDTO getStats();
    List<ChartDataDTO> getAnalytics(int months);
    List<RecentActivityDTO> getRecentActivities(int limit);
    List<RecentApprovalDTO> getRecentApprovals(int limit);
    List<OnboardingProgressDTO> getOnboardingProgress();
}
