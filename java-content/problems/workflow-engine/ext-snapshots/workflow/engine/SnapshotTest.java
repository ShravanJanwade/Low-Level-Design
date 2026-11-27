package workflow.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.model.Event;
import workflow.model.Guard;
import workflow.model.HistoryEntry;
import workflow.model.Snapshot;
import workflow.model.Transition;

@DisplayName("Snapshots")
class SnapshotTest {
    private final WorkflowDefinition purchaseOrder = new WorkflowDefinition("DRAFT", List.of(
            new Transition("DRAFT", "submit", "SUBMITTED"),
            new Transition("SUBMITTED", "approve", "APPROVED", Guard.ALWAYS,
                    (event, variables) -> Map.of("approvedBy", event.payload().get("approver"))),
            new Transition("APPROVED", "order", "ORDERED", Guard.ALWAYS,
                    (event, variables) -> Map.of("supplier", event.payload().get("supplier")))));

    @Test
    @DisplayName("a snapshot and the events after it rebuild the same workflow as a full replay")
    void snapshotAndLaterEvents() {
        Workflow order = purchaseOrder.start("PO-1", Map.of("amountCents", "42000"));
        order.fire("submit");
        order.fire("approve", Map.of("approver", "dina"));
        Snapshot snapshot = order.snapshot();
        order.fire("order", Map.of("supplier", "Acme"));
        List<Event> later = order.history().stream().skip(snapshot.sequence()).map(HistoryEntry::event).toList();

        Workflow restored = purchaseOrder.restore("PO-1", snapshot, later);

        assertEquals("ORDERED", restored.state());
        assertEquals(order.variables(), restored.variables());
        assertEquals(order.snapshot(), restored.snapshot());
    }

    @Test
    @DisplayName("events after a restore are numbered after the snapshot")
    void numbering() {
        Workflow restored = purchaseOrder.restore("PO-1",
                new Snapshot("SUBMITTED", Map.of("amountCents", "42000"), 7), List.of());

        restored.fire("approve", Map.of("approver", "dina"));

        assertEquals(new HistoryEntry(8, Event.of("approve", Map.of("approver", "dina")), "SUBMITTED", "APPROVED"),
                restored.history().get(0));
    }
}
