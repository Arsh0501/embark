package com.wissen.employee.onboarding.portal.eos.listener;

import lombok.extern.slf4j.Slf4j;
import org.flowable.engine.delegate.DelegateExecution;
import org.flowable.engine.delegate.ExecutionListener;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class WorkflowCompletionListener implements ExecutionListener {

    @Override
    public void notify(DelegateExecution execution) {
        log.info("Onboarding process {} completed", execution.getProcessInstanceId());
    }
}
