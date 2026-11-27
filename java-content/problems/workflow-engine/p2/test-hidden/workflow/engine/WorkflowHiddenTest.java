package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.exception.InvalidTransitionException;
import workflow.model.Transition;

@DisplayName("Workflow, part 1, hidden cases")
class WorkflowHiddenTest {
    @Test
    @DisplayName("a table needs at least one transition")
    void emptyTable() {
        assertThrows(IllegalArgumentException.class, () -> new WorkflowDefinition("DRAFT", List.of()));
    }

    @Test
    @DisplayName("the initial state must appear in the table")
    void unknownInitialState() {
        assertThrows(IllegalArgumentException.class,
                () -> new WorkflowDefinition("NEW", List.of(new Transition("DRAFT", "submit", "SUBMITTED"))));
    }

    @Test
    @DisplayName("two unguarded rows for the same state and event are refused")
    void duplicateRows() {
        assertThrows(IllegalArgumentException.class, () -> new WorkflowDefinition("DRAFT", List.of(
                new Transition("DRAFT", "submit", "SUBMITTED"),
                new Transition("DRAFT", "submit", "REVIEW"))));
    }

    @Test
    @DisplayName("state and event names cannot be blank")
    void blankNames() {
        assertThrows(IllegalArgumentException.class, () -> new Transition(" ", "submit", "SUBMITTED"));
        assertThrows(IllegalArgumentException.class, () -> new Transition("DRAFT", "", "SUBMITTED"));
        assertThrows(NullPointerException.class, () -> new Transition("DRAFT", "submit", null));
    }

    @Test
    @DisplayName("an event no state knows is refused, and the message says what is allowed")
    void unknownEvent() {
        Workflow order = definition().start("PO-1");

        InvalidTransitionException refused = assertThrows(InvalidTransitionException.class, () -> order.fire("ship"));

        assertTrue(refused.getMessage().contains("submit"), refused.getMessage());
    }

    @Test
    @DisplayName("a finished workflow refuses every event")
    void finishedRefusesEverything() {
        Workflow order = definition().start("PO-1");
        order.fire("submit");

        assertThrows(InvalidTransitionException.class, () -> order.fire("submit"));
        assertEquals("SUBMITTED", order.state());
    }

    @Test
    @DisplayName("the definition keeps its own copy of the table")
    void copiesTheTable() {
        List<Transition> rows = new ArrayList<>(List.of(new Transition("DRAFT", "submit", "SUBMITTED")));
        WorkflowDefinition definition = new WorkflowDefinition("DRAFT", rows);

        rows.add(new Transition("SUBMITTED", "approve", "APPROVED"));
        Workflow order = definition.start("PO-1");
        order.fire("submit");

        assertTrue(order.isFinished());
    }

    @Test
    @DisplayName("a workflow needs an id")
    void needsAnId() {
        assertThrows(IllegalArgumentException.class, () -> definition().start(" "));
        assertThrows(NullPointerException.class, () -> definition().start(null));
    }

    @Test
    @DisplayName("the initial state may be one that is only ever entered")
    void initialStateAsTarget() {
        WorkflowDefinition definition = new WorkflowDefinition("SUBMITTED", List.of(new Transition("DRAFT", "submit", "SUBMITTED")));

        assertTrue(definition.start("PO-1").isFinished());
    }

    private static WorkflowDefinition definition() {
        return new WorkflowDefinition("DRAFT", List.of(new Transition("DRAFT", "submit", "SUBMITTED")));
    }
}
