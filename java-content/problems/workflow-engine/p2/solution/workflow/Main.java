package workflow;

import java.util.List;
import java.util.Map;
import workflow.engine.Workflow;
import workflow.engine.WorkflowDefinition;
import workflow.exception.GuardRefusedException;
import workflow.model.Action;
import workflow.model.Guard;
import workflow.model.Transition;

/** Runs parts 1 and 2: a purchase order workflow whose guards route approvals and whose actions record who did what. */
public final class Main {
    public static void main(String[] args) {
        WorkflowDefinition purchaseOrder = purchaseOrder();

        Workflow small = purchaseOrder.start("PO-1", Map.of("amountCents", "42000"));
        small.fire("submit");
        small.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));
        small.fire("order", Map.of("supplier", "Acme"));
        show(small);

        Workflow large = purchaseOrder.start("PO-2", Map.of("amountCents", "250000"));
        large.fire("submit");
        large.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));
        show(large);
        large.fire("approve", Map.of("approver", "omar", "role", "director"));
        show(large);

        Workflow empty = purchaseOrder.start("PO-3", Map.of("amountCents", "0"));
        try {
            empty.fire("submit");
        } catch (GuardRefusedException refused) {
            System.out.println("PO-3 refused: " + refused.getMessage());
        }
    }

    /** The example workflow: two guarded rows for approve send large orders to a director. */
    static WorkflowDefinition purchaseOrder() {
        Guard positive = (event, variables) -> cents(variables.get("amountCents")) > 0;
        Guard withinLimit = (event, variables) ->
                cents(variables.get("amountCents")) <= cents(event.payload().get("limitCents"));
        Guard overLimit = (event, variables) -> !withinLimit.allows(event, variables);
        Guard director = (event, variables) -> "director".equals(event.payload().get("role"));
        Action recordApprover = (event, variables) -> Map.of("approvedBy", event.payload().get("approver"));
        Action recordReason = (event, variables) -> Map.of("reason", event.payload().getOrDefault("reason", "none given"));
        Action recordSupplier = (event, variables) -> Map.of("supplier", event.payload().get("supplier"));
        return new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED", positive, Action.NONE),
                new Transition("SUBMITTED", "approve", "APPROVED", withinLimit, recordApprover),
                new Transition("SUBMITTED", "approve", "ESCALATED", overLimit, Action.NONE),
                new Transition("ESCALATED", "approve", "APPROVED", director, recordApprover),
                new Transition("SUBMITTED", "reject", "REJECTED", Guard.ALWAYS, recordReason),
                new Transition("REJECTED", "revise", "DRAFT"),
                new Transition("APPROVED", "order", "ORDERED", Guard.ALWAYS, recordSupplier)));
    }

    private static long cents(String text) {
        return Long.parseLong(text);
    }

    private static void show(Workflow workflow) {
        System.out.println(workflow.id() + " is " + workflow.state() + ", variables " + workflow.variables());
    }
}
