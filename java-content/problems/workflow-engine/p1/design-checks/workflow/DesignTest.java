package workflow;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import workflow.engine.Workflow;
import workflow.engine.WorkflowDefinition;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Workflow and WorkflowDefinition keep every field private")
    void fieldsArePrivate() {
        for (Class<?> type : new Class<?>[] {Workflow.class, WorkflowDefinition.class}) {
            for (Field field : type.getDeclaredFields()) {
                assertTrue(Modifier.isPrivate(field.getModifiers()),
                        type.getSimpleName() + "." + field.getName() + " should be private: only the engine may change a state");
            }
        }
    }
}
