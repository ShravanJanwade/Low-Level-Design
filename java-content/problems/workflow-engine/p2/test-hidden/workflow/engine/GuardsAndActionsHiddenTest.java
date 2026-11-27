package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.exception.GuardRefusedException;
import workflow.model.Action;
import workflow.model.Guard;
import workflow.model.Transition;

@DisplayName("Guards and actions, part 2, hidden cases")
class GuardsAndActionsHiddenTest {
    private static final Guard EXPRESS = (event, variables) -> "yes".equals(event.payload().get("express"));

    @Test
    @DisplayName("a guarded row after an unguarded one for the same event is refused, since it could never fire")
    void unreachableRow() {
        assertThrows(IllegalArgumentException.class, () -> new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED"),
                new Transition("DRAFT", "submit", "EXPRESS", EXPRESS, Action.NONE))));
    }

    @Test
    @DisplayName("an unguarded row after guarded ones catches every event they refuse")
    void fallbackRow() {
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "EXPRESS", EXPRESS, Action.NONE),
                new Transition("DRAFT", "submit", "SUBMITTED")));
        Workflow express = definition.start("PO-1");
        Workflow normal = definition.start("PO-2");

        express.fire("submit", Map.of("express", "yes"));
        normal.fire("submit");

        assertEquals("EXPRESS", express.state());
        assertEquals("SUBMITTED", normal.state());
    }

    @Test
    @DisplayName("the action of a row whose guard refused never runs")
    void refusedRowRunsNoAction() {
        AtomicInteger runs = new AtomicInteger();
        Action counted = (event, variables) -> {
            runs.incrementAndGet();
            return Map.of();
        };
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "EXPRESS", EXPRESS, counted),
                new Transition("DRAFT", "submit", "SUBMITTED")));
        Workflow order = definition.start("PO-1");

        order.fire("submit");

        assertEquals("SUBMITTED", order.state());
        assertEquals(0, runs.get());
    }

    @Test
    @DisplayName("an action that throws leaves the state and the variables as they were")
    void failingAction() {
        Action failing = (event, variables) -> {
            throw new IllegalStateException("supplier service is down");
        };
        WorkflowDefinition definition = new WorkflowDefinition("APPROVED", List.of(
                new Transition("APPROVED", "order", "ORDERED", Guard.ALWAYS, failing)));
        Workflow order = definition.start("PO-1", Map.of("amountCents", "42000"));

        assertThrows(IllegalStateException.class, () -> order.fire("order"));

        assertEquals("APPROVED", order.state());
        assertEquals(Map.of("amountCents", "42000"), order.variables());
    }

    @Test
    @DisplayName("an action cannot change the variables it is shown, only return updates")
    void readOnlyVariablesForActions() {
        Action sneaky = (event, variables) -> {
            variables.put("approvedBy", "nobody");
            return Map.of();
        };
        WorkflowDefinition definition = new WorkflowDefinition("SUBMITTED", List.of(
                new Transition("SUBMITTED", "approve", "APPROVED", Guard.ALWAYS, sneaky)));
        Workflow order = definition.start("PO-1", Map.of("amountCents", "42000"));

        assertThrows(UnsupportedOperationException.class, () -> order.fire("approve"));

        assertEquals("SUBMITTED", order.state());
        assertEquals(Map.of("amountCents", "42000"), order.variables());
    }

    @Test
    @DisplayName("each event's guards and action see the variables left by the event before")
    void variablesCarryOver() {
        Guard belowThree = (event, variables) -> Integer.parseInt(variables.get("reminders")) < 3;
        Action count = (event, variables) ->
                Map.of("reminders", String.valueOf(Integer.parseInt(variables.get("reminders")) + 1));
        WorkflowDefinition definition = new WorkflowDefinition("WAITING", List.of(
                new Transition("WAITING", "remind", "WAITING", belowThree, count),
                new Transition("WAITING", "remind", "OVERDUE")));
        Workflow invoice = definition.start("INV-1", Map.of("reminders", "0"));

        invoice.fire("remind");
        invoice.fire("remind");
        invoice.fire("remind");
        assertEquals("WAITING", invoice.state());
        invoice.fire("remind");

        assertEquals("OVERDUE", invoice.state());
        assertEquals("3", invoice.variables().get("reminders"));
    }

    @Test
    @DisplayName("an action can overwrite a variable that is already set")
    void overwrite() {
        Action reprice = (event, variables) -> Map.of("amountCents", event.payload().get("amountCents"));
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "reprice", "DRAFT", Guard.ALWAYS, reprice),
                new Transition("DRAFT", "submit", "SUBMITTED")));
        Workflow order = definition.start("PO-1", Map.of("amountCents", "42000"));

        order.fire("reprice", Map.of("amountCents", "39000"));

        assertEquals(Map.of("amountCents", "39000"), order.variables());
    }

    @Test
    @DisplayName("variables() cannot be used to change the workflow")
    void variablesAreReadOnly() {
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED")));
        Workflow order = definition.start("PO-1", Map.of("amountCents", "42000"));

        try {
            order.variables().put("amountCents", "1");
        } catch (UnsupportedOperationException expected) {
            // a read-only view is one way to keep the variables safe; a copy is the other
        }

        assertEquals(Map.of("amountCents", "42000"), order.variables());
    }

    @Test
    @DisplayName("the workflow keeps its own copy of the starting variables")
    void copiesStartingVariables() {
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED")));
        Map<String, String> starting = new HashMap<>(Map.of("amountCents", "42000"));
        Workflow order = definition.start("PO-1", starting);

        starting.put("amountCents", "1");

        assertEquals(Map.of("amountCents", "42000"), order.variables());
    }

    @Test
    @DisplayName("a guard refusal names the event and the state")
    void refusalMessage() {
        WorkflowDefinition definition = new WorkflowDefinition("ESCALATED", List.of(
                new Transition("ESCALATED", "approve", "APPROVED",
                        (event, variables) -> "director".equals(event.payload().get("role")), Action.NONE)));
        Workflow order = definition.start("PO-1");

        GuardRefusedException refused = assertThrows(GuardRefusedException.class,
                () -> order.fire("approve", Map.of("role", "manager")));

        assertTrue(refused.getMessage().contains("approve"), refused.getMessage());
        assertTrue(refused.getMessage().contains("ESCALATED"), refused.getMessage());
    }

    @Test
    @DisplayName("a missing payload or missing starting variables are refused")
    void nulls() {
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED")));
        Workflow order = definition.start("PO-1");

        assertThrows(NullPointerException.class, () -> order.fire("submit", null));
        assertThrows(NullPointerException.class, () -> definition.start("PO-2", null));
        assertEquals("DRAFT", order.state());
    }
}
