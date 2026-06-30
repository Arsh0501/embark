package com.wissen.employee.onboarding.portal.eos.listener;

import lombok.extern.slf4j.Slf4j;
import org.flowable.engine.delegate.DelegateExecution;
import org.flowable.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class DocumentVerificationListener implements JavaDelegate {

    @Override
    public void execute(DelegateExecution execution) {
        log.info("Document verification completed for process {}", execution.getProcessInstanceId());
    }
}
