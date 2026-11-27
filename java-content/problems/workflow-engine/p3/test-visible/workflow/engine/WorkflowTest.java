package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.exception.InvalidTransitionException;
import workflow.model.Transition;

@DisplayName("Workflow, part 1")
class WorkflowTest {
    private final WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
            new Transition("DRAFT", "submit", "SUBMITTED"),
            new Transition("SUBMITTED", "approve", "APPROVED"),
            new Transition("SUBMITTED", "reject", "REJECTED"),
            new Transition("REJECTED", "revise", "DRAFT"),
            new Transition("APPROVED", "order", "ORDERED")));

    @Test
    @DisplayName("a new workflow starts in the initial state")
    void initialState() {
        Workflow order = purchaseOrder.start("PO-1");

        assertEquals("PO-1", order.id());
        assertEquals("DRAFT", order.state());
    }

    @Test
    @DisplayName("firing an event follows the transition table")
    void followsTheTable() {
        Workflow order = purchaseOrder.start("PO-1");

        order.fire("submit");
        order.fire("approve");

        assertEquals("APPROVED", order.state());
    }

    @Test
    @DisplayName("a workflow can loop back to an earlier state")
    void loopsBack() {
        Workflow order = purchaseOrder.start("PO-1");

        order.fire("submit");
        order.fire("reject");
        order.fire("revise");

        assertEquals("DRAFT", order.state());
    }

    @Test
    @DisplayName("an event the current state does not allow is refused, and the state stays")
    void refused() {
        Workflow order = purchaseOrder.start("PO-1");

        assertThrows(InvalidTransitionException.class, () -> order.fire("approve"));
        assertEquals("DRAFT", order.state());
    }

    @Test
    @DisplayName("allowedEvents lists the events of the current state in alphabetical order")
    void allowedEvents() {
        Workflow order = purchaseOrder.start("PO-1");
        order.fire("submit");

        assertEquals(List.of("approve", "reject"), List.copyOf(order.allowedEvents()));
    }

    @Test
    @DisplayName("a state with no way out is finished")
    void finished() {
        Workflow order = purchaseOrder.start("PO-1");
        order.fire("submit");
        assertFalse(order.isFinished());
        order.fire("approve");
        order.fire("order");

        assertTrue(order.isFinished());
        assertEquals(Set.of(), order.allowedEvents());
    }

    @Test
    @DisplayName("workflows started from one definition move independently")
    void independent() {
        Workflow first = purchaseOrder.start("PO-1");
        Workflow second = purchaseOrder.start("PO-2");

        first.fire("submit");

        assertEquals("SUBMITTED", first.state());
        assertEquals("DRAFT", second.state());
    }
}
