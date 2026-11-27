package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.exception.GuardRefusedException;
import workflow.exception.InvalidTransitionException;
import workflow.exception.ReplayException;
import workflow.model.Action;
import workflow.model.Event;
import workflow.model.Guard;
import workflow.model.HistoryEntry;
import workflow.model.Transition;

@DisplayName("History and replay, part 3, hidden cases")
class HistoryHiddenTest {
    private static final Map<String, String> STARTING = Map.of("amountCents", "250000");
    private static final Map<String, String> MANAGER = Map.of("approver", "dina", "limitCents", "100000");
    private static final Map<String, String> DIRECTOR = Map.of("approver", "omar", "role", "director");

    private static final Guard POSITIVE = (event, variables) -> cents(variables.get("amountCents")) > 0;
    private static final Guard WITHIN_LIMIT = (event, variables) ->
            cents(variables.get("amountCents")) <= cents(event.payload().get("limitCents"));
    private static final Guard OVER_LIMIT = (event, variables) -> !WITHIN_LIMIT.allows(event, variables);
    private static final Guard IS_DIRECTOR = (event, variables) -> "director".equals(event.payload().get("role"));
    private static final Action RECORD_APPROVER = (event, variables) ->
            Map.of("approvedBy", event.payload().get("approver"));
    private static final Action RECORD_REASON = (event, variables) -> Map.of("reason", event.payload().get("reason"));

    private final WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
            new Transition("DRAFT", "submit", "SUBMITTED", POSITIVE, Action.NONE),
            new Transition("SUBMITTED", "approve", "APPROVED", WITHIN_LIMIT, RECORD_APPROVER),
            new Transition("SUBMITTED", "approve", "ESCALATED", OVER_LIMIT, Action.NONE),
            new Transition("ESCALATED", "approve", "APPROVED", IS_DIRECTOR, RECORD_APPROVER),
            new Transition("SUBMITTED", "reject", "REJECTED", Guard.ALWAYS, RECORD_REASON),
            new Transition("REJECTED", "revise", "DRAFT")));

    private static long cents(String text) {
        return Long.parseLong(text);
    }

    private Workflow escalated() {
        Workflow order = purchaseOrder.start("PO-2", STARTING);
        order.fire("submit");
        order.fire("approve", MANAGER);
        return order;
    }

    private static List<Event> events(Workflow workflow) {
        return workflow.history().stream().map(HistoryEntry::event).toList();
    }

    @Test
    @DisplayName("a new workflow has an empty history")
    void emptyHistory() {
        assertEquals(List.of(), purchaseOrder.start("PO-1", STARTING).history());
    }

    @Test
    @DisplayName("history() cannot be used to change the workflow's history")
    void historyIsReadOnly() {
        Workflow order = escalated();

        try {
            order.history().clear();
        } catch (UnsupportedOperationException expected) {
            // a read-only view is one way to keep the history safe; a copy is the other
        }

        assertEquals(2, order.history().size());
    }

    @Test
    @DisplayName("replay runs the guards again, so different starting variables can refuse an event")
    void replayRunsGuards() {
        List<Event> events = events(escalated());

        ReplayException failed = assertThrows(ReplayException.class,
                () -> purchaseOrder.replay("PO-2", Map.of("amountCents", "0"), events));

        assertEquals(1, failed.position());
        assertEquals(GuardRefusedException.class, failed.getCause().getClass());
    }

    @Test
    @DisplayName("replaying no events gives a fresh workflow with the starting variables")
    void replayNothing() {
        Workflow fresh = purchaseOrder.replay("PO-3", STARTING, List.of());

        assertEquals("DRAFT", fresh.state());
        assertEquals(STARTING, fresh.variables());
        assertEquals(List.of(), fresh.history());
    }

    @Test
    @DisplayName("replaying leaves the original workflow untouched")
    void originalUntouched() {
        Workflow order = escalated();
        Workflow rebuilt = purchaseOrder.replay("PO-2", STARTING, events(order));

        rebuilt.fire("approve", DIRECTOR);

        assertEquals("ESCALATED", order.state());
        assertEquals(2, order.history().size());
        assertEquals(STARTING, order.variables());
    }

    @Test
    @DisplayName("a rebuilt workflow carries on, numbering new events after the replayed ones")
    void carriesOn() {
        Workflow rebuilt = purchaseOrder.replay("PO-2", STARTING, events(escalated()));

        rebuilt.fire("approve", DIRECTOR);

        assertEquals(new HistoryEntry(3, Event.of("approve", DIRECTOR), "ESCALATED", "APPROVED"),
                rebuilt.history().get(2));
        assertEquals("omar", rebuilt.variables().get("approvedBy"));
    }

    @Test
    @DisplayName("replaying against a changed table reports the first event the new table refuses")
    void changedTable() {
        Workflow order = purchaseOrder.start("PO-4", STARTING);
        order.fire("submit");
        order.fire("reject", Map.of("reason", "wrong supplier"));
        order.fire("revise");
        WorkflowDefinition withoutRevise = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED", POSITIVE, Action.NONE),
                new Transition("SUBMITTED", "reject", "REJECTED", Guard.ALWAYS, RECORD_REASON)));

        ReplayException failed = assertThrows(ReplayException.class,
                () -> withoutRevise.replay("PO-4", STARTING, events(order)));

        assertEquals(3, failed.position());
        assertEquals("revise", failed.event().name());
        assertEquals(InvalidTransitionException.class, failed.getCause().getClass());
    }

    @Test
    @DisplayName("any failure during replay is reported with its position, not only refusals")
    void failingActionDuringReplay() {
        List<Event> events = List.of(Event.of("submit"), Event.of("reject"));

        ReplayException failed = assertThrows(ReplayException.class,
                () -> purchaseOrder.replay("PO-5", STARTING, events));

        assertEquals(2, failed.position());
        assertTrue(failed.getCause() instanceof NullPointerException, String.valueOf(failed.getCause()));
    }
}
