package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.DocumentCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentCategoryRepository extends JpaRepository<DocumentCategory, Long> {
}
