package com.wissen.employee.onboarding.portal.eos.dto.employee;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrgChartNodeDTO {
    private Long id;
    private String name;
    private String designation;
    private String department;
    private String status;
    private String imageUrl;
    private List<OrgChartNodeDTO> children;
}
