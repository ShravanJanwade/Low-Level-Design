package workflow;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import workflow.engine.Workflow;
import workflow.engine.WorkflowDefinition;
import workflow.exception.ReplayException;
import workflow.model.Action;
import workflow.model.Event;
import workflow.model.Guard;
import workflow.model.HistoryEntry;
import workflow.model.Transition;

/** Runs all three parts: a purchase order goes through the table, then is rebuilt from its history. */
public final class Main {
    public static void main(String[] args) {
        WorkflowDefinition purchaseOrder = purchaseOrder();
        Map<String, String> starting = Map.of("amountCents", "250000");

        Workflow order = purchaseOrder.start("PO-2", starting);
        order.fire("submit");
        order.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));
        order.fire("approve", Map.of("approver", "omar", "role", "director"));
        order.fire("order", Map.of("supplier", "Acme"));
        order.history().forEach(entry -> System.out.println(describe(entry)));

        List<Event> events = order.history().stream().map(HistoryEntry::event).toList();
        Workflow rebuilt = purchaseOrder.replay("PO-2", starting, events);
        System.out.println("Rebuilt from " + events.size() + " events: " + rebuilt.state()
                + ", variables " + rebuilt.variables());

        Workflow earlier = purchaseOrder.replay("PO-2", starting, events.subList(0, 2));
        System.out.println("After its first 2 events PO-2 was " + earlier.state());

        try {
            purchaseOrder.replay("PO-2", Map.of("amountCents", "0"), events);
        } catch (ReplayException failed) {
            System.out.println("Replay with amountCents 0: " + failed.getMessage());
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

    private static String describe(HistoryEntry entry) {
        Map<String, String> payload = entry.event().payload();
        return entry.sequence() + ". " + entry.event().name() + (payload.isEmpty() ? "" : " " + new TreeMap<>(payload))
                + ": " + entry.from() + " -> " + entry.to();
    }
}
