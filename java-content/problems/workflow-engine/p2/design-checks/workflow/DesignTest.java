package workflow;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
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

    @Test
    @DisplayName("Workflow has no public setter: its state and variables change only through fire")
    void noSetters() {
        for (Method method : Workflow.class.getDeclaredMethods()) {
            if (Modifier.isPublic(method.getModifiers())) {
                assertFalse(method.getName().startsWith("set"),
                        "Workflow." + method.getName() + " lets callers skip the table; change state only by firing events");
            }
        }
    }
}
