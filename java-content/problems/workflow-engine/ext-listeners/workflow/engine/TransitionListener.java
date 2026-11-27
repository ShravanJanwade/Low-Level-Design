package workflow.engine;

import workflow.model.HistoryEntry;

/** Hears each accepted event after the workflow has moved, to send an email or call another service. */
@FunctionalInterface
public interface TransitionListener {
    void transitioned(String workflowId, HistoryEntry entry);
}
