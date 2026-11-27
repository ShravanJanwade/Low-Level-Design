package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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

@DisplayName("History and replay, part 3")
class HistoryTest {
    private static final Map<String, String> STARTING = Map.of("amountCents", "250000");
    private static final Map<String, String> MANAGER = Map.of("approver", "dina", "limitCents", "100000");
    private static final Map<String, String> DIRECTOR = Map.of("approver", "omar", "role", "director");

    private static final Guard WITHIN_LIMIT = (event, variables) ->
            cents(variables.get("amountCents")) <= cents(event.payload().get("limitCents"));
    private static final Guard OVER_LIMIT = (event, variables) -> !WITHIN_LIMIT.allows(event, variables);
    private static final Guard IS_DIRECTOR = (event, variables) -> "director".equals(event.payload().get("role"));
    private static final Action RECORD_APPROVER = (event, variables) ->
            Map.of("approvedBy", event.payload().get("approver"));
    private static final Action RECORD_SUPPLIER = (event, variables) ->
            Map.of("supplier", event.payload().get("supplier"));

    private final WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
            new Transition("DRAFT", "submit", "SUBMITTED",
                    (event, variables) -> cents(variables.get("amountCents")) > 0, Action.NONE),
            new Transition("SUBMITTED", "approve", "APPROVED", WITHIN_LIMIT, RECORD_APPROVER),
            new Transition("SUBMITTED", "approve", "ESCALATED", OVER_LIMIT, Action.NONE),
            new Transition("ESCALATED", "approve", "APPROVED", IS_DIRECTOR, RECORD_APPROVER),
            new Transition("APPROVED", "order", "ORDERED", Guard.ALWAYS, RECORD_SUPPLIER)));

    private static long cents(String text) {
        return Long.parseLong(text);
    }

    private Workflow ordered() {
        Workflow order = purchaseOrder.start("PO-2", STARTING);
        order.fire("submit");
        order.fire("approve", MANAGER);
        order.fire("approve", DIRECTOR);
        order.fire("order", Map.of("supplier", "Acme"));
        return order;
    }

    private static List<Event> events(Workflow workflow) {
        return workflow.history().stream().map(HistoryEntry::event).toList();
    }

    @Test
    @DisplayName("each accepted event is recorded with its number and the states it moved between")
    void recorded() {
        Workflow order = purchaseOrder.start("PO-2", STARTING);

        order.fire("submit");
        order.fire("approve", MANAGER);

        assertEquals(List.of(
                new HistoryEntry(1, Event.of("submit"), "DRAFT", "SUBMITTED"),
                new HistoryEntry(2, Event.of("approve", MANAGER), "SUBMITTED", "ESCALATED")),
                order.history());
    }

    @Test
    @DisplayName("refused events leave no trace in the history")
    void refusedEventsLeaveNoTrace() {
        Workflow order = purchaseOrder.start("PO-2", STARTING);
        order.fire("submit");

        assertThrows(InvalidTransitionException.class, () -> order.fire("order", Map.of("supplier", "Acme")));
        order.fire("approve", MANAGER);
        assertThrows(GuardRefusedException.class,
                () -> order.fire("approve", Map.of("approver", "lee", "role", "manager")));

        assertEquals(2, order.history().size());
        assertEquals("ESCALATED", order.history().get(1).to());
    }

    @Test
    @DisplayName("replaying the history's events rebuilds the same state and variables")
    void replayRebuilds() {
        Workflow order = ordered();

        Workflow rebuilt = purchaseOrder.replay("PO-2", STARTING, events(order));

        assertEquals("PO-2", rebuilt.id());
        assertEquals("ORDERED", rebuilt.state());
        assertEquals(order.variables(), rebuilt.variables());
    }

    @Test
    @DisplayName("replaying the first events gives the workflow as it was at that point")
    void replayFirstEvents() {
        Workflow order = ordered();

        Workflow earlier = purchaseOrder.replay("PO-2", STARTING, events(order).subList(0, 2));

        assertEquals("ESCALATED", earlier.state());
        assertEquals(STARTING, earlier.variables());
    }

    @Test
    @DisplayName("the rebuilt workflow has the same history as the original")
    void rebuiltHistory() {
        Workflow order = ordered();

        Workflow rebuilt = purchaseOrder.replay("PO-2", STARTING, events(order));

        assertEquals(order.history(), rebuilt.history());
    }

    @Test
    @DisplayName("an event that cannot happen during replay is reported with its position")
    void replayRefused() {
        List<Event> events = List.of(Event.of("submit"), Event.of("order", Map.of("supplier", "Acme")));

        ReplayException failed = assertThrows(ReplayException.class,
                () -> purchaseOrder.replay("PO-9", STARTING, events));

        assertEquals(2, failed.position());
        assertEquals(InvalidTransitionException.class, failed.getCause().getClass());
    }
}
