package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.exception.GuardRefusedException;
import workflow.exception.InvalidTransitionException;
import workflow.model.Action;
import workflow.model.Guard;
import workflow.model.Transition;

@DisplayName("Guards and actions, part 2")
class GuardsAndActionsTest {
    private static final Guard POSITIVE = (event, variables) -> cents(variables.get("amountCents")) > 0;
    private static final Guard WITHIN_LIMIT = (event, variables) ->
            cents(variables.get("amountCents")) <= cents(event.payload().get("limitCents"));
    private static final Guard OVER_LIMIT = (event, variables) -> !WITHIN_LIMIT.allows(event, variables);
    private static final Guard DIRECTOR = (event, variables) -> "director".equals(event.payload().get("role"));
    private static final Action RECORD_APPROVER = (event, variables) ->
            Map.of("approvedBy", event.payload().get("approver"));
    private static final Action RECORD_REASON = (event, variables) -> Map.of("reason", event.payload().get("reason"));

    private final WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
            new Transition("DRAFT", "submit", "SUBMITTED", POSITIVE, Action.NONE),
            new Transition("SUBMITTED", "approve", "APPROVED", WITHIN_LIMIT, RECORD_APPROVER),
            new Transition("SUBMITTED", "approve", "ESCALATED", OVER_LIMIT, Action.NONE),
            new Transition("ESCALATED", "approve", "APPROVED", DIRECTOR, RECORD_APPROVER),
            new Transition("SUBMITTED", "reject", "REJECTED", Guard.ALWAYS, RECORD_REASON),
            new Transition("REJECTED", "revise", "DRAFT")));

    private static long cents(String text) {
        return Long.parseLong(text);
    }

    private Workflow submitted(String amountCents) {
        Workflow order = purchaseOrder.start("PO-1", Map.of("amountCents", amountCents));
        order.fire("submit");
        return order;
    }

    @Test
    @DisplayName("a guard that allows the event lets the transition happen")
    void guardAllows() {
        Workflow order = purchaseOrder.start("PO-1", Map.of("amountCents", "42000"));

        order.fire("submit");

        assertEquals("SUBMITTED", order.state());
    }

    @Test
    @DisplayName("a guard that refuses throws GuardRefusedException and changes nothing")
    void guardRefuses() {
        Workflow order = purchaseOrder.start("PO-1", Map.of("amountCents", "0"));

        assertThrows(GuardRefusedException.class, () -> order.fire("submit"));

        assertEquals("DRAFT", order.state());
        assertEquals(Map.of("amountCents", "0"), order.variables());
    }

    @Test
    @DisplayName("of several rows for one event, the first whose guard allows it wins")
    void firstAllowedRowWins() {
        Workflow small = submitted("42000");
        Workflow large = submitted("250000");

        small.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));
        large.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));

        assertEquals("APPROVED", small.state());
        assertEquals("ESCALATED", large.state());
    }

    @Test
    @DisplayName("an action's updates are added to the variables")
    void actionUpdatesVariables() {
        Workflow order = submitted("42000");

        order.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));

        assertEquals(Map.of("amountCents", "42000", "approvedBy", "dina"), order.variables());
    }

    @Test
    @DisplayName("guards and actions read the event's payload")
    void payload() {
        Workflow order = submitted("250000");
        order.fire("approve", Map.of("approver", "dina", "limitCents", "100000"));

        assertThrows(GuardRefusedException.class,
                () -> order.fire("approve", Map.of("approver", "lee", "role", "manager")));
        order.fire("approve", Map.of("approver", "omar", "role", "director"));

        assertEquals("APPROVED", order.state());
        assertEquals("omar", order.variables().get("approvedBy"));
    }

    @Test
    @DisplayName("an event the state does not allow at all is an InvalidTransitionException, not a guard refusal")
    void notAllowedAtAll() {
        Workflow order = purchaseOrder.start("PO-1", Map.of("amountCents", "42000"));

        assertThrows(InvalidTransitionException.class,
                () -> order.fire("approve", Map.of("approver", "dina", "limitCents", "100000")));
        assertEquals("DRAFT", order.state());
    }

    @Test
    @DisplayName("a workflow starts with the variables it is given")
    void startingVariables() {
        assertEquals(Map.of("amountCents", "42000"),
                purchaseOrder.start("PO-1", Map.of("amountCents", "42000")).variables());
        assertEquals(Map.of(), purchaseOrder.start("PO-2").variables());
    }

    @Test
    @DisplayName("rows without a guard or action still work as in part 1")
    void plainRows() {
        Workflow order = submitted("42000");

        order.fire("reject", Map.of("reason", "wrong supplier"));
        order.fire("revise");

        assertEquals("DRAFT", order.state());
        assertEquals("wrong supplier", order.variables().get("reason"));
    }
}
