package workflow;

import java.util.List;
import workflow.engine.Workflow;
import workflow.engine.WorkflowDefinition;
import workflow.exception.InvalidTransitionException;
import workflow.model.Transition;

/** Runs part 1: a purchase order workflow defined as a transition table, and two orders that follow it. */
public final class Main {
    public static void main(String[] args) {
        WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED"),
                new Transition("SUBMITTED", "approve", "APPROVED"),
                new Transition("SUBMITTED", "reject", "REJECTED"),
                new Transition("REJECTED", "revise", "DRAFT"),
                new Transition("APPROVED", "order", "ORDERED")));

        Workflow first = purchaseOrder.start("PO-1");
        run(first, "submit", "approve", "order");
        Workflow second = purchaseOrder.start("PO-2");
        run(second, "submit", "reject", "revise", "submit");
        try {
            first.fire("submit");
        } catch (InvalidTransitionException refused) {
            System.out.println("PO-1 refused: " + refused.getMessage());
        }
    }

    private static void run(Workflow workflow, String... events) {
        StringBuilder line = new StringBuilder(workflow.id() + ": " + workflow.state());
        for (String event : events) {
            workflow.fire(event);
            line.append(" --").append(event).append("--> ").append(workflow.state());
        }
        System.out.println(line + (workflow.isFinished() ? " (finished)" : ", next: " + workflow.allowedEvents()));
    }
}
