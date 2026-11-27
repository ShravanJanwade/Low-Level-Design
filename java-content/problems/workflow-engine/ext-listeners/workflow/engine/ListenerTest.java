package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.exception.InvalidTransitionException;
import workflow.model.HistoryEntry;
import workflow.model.Transition;

@DisplayName("Transition listeners")
class ListenerTest {
    private final List<String> heard = new ArrayList<>();
    private final WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
            new Transition("DRAFT", "submit", "SUBMITTED"),
            new Transition("SUBMITTED", "approve", "APPROVED")),
            List.of((id, entry) -> heard.add(id + " " + entry.event().name() + " -> " + entry.to())));

    @Test
    @DisplayName("listeners hear each accepted event, in order, and never a refused one")
    void hearsAcceptedEvents() {
        Workflow order = purchaseOrder.start("PO-1");

        order.fire("submit");
        assertThrows(InvalidTransitionException.class, () -> order.fire("order"));
        order.fire("approve");

        assertEquals(List.of("PO-1 submit -> SUBMITTED", "PO-1 approve -> APPROVED"), heard);
    }

    @Test
    @DisplayName("replay rebuilds a workflow without telling the listeners again")
    void replayIsSilent() {
        Workflow order = purchaseOrder.start("PO-1");
        order.fire("submit");
        heard.clear();

        Workflow rebuilt = purchaseOrder.replay("PO-1", Map.of(),
                order.history().stream().map(HistoryEntry::event).toList());
        assertEquals(List.of(), heard);
        rebuilt.fire("approve");

        assertEquals(List.of("PO-1 approve -> APPROVED"), heard);
    }
}
