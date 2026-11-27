package dailygrind.edits;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.util.Arrays;
import java.util.Collection;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CommandDesignTest {
    @Test
    @DisplayName("EditHistory keeps its edits in collections of OrderEdit")
    void historyHoldsEdits() {
        boolean holdsEdits = Arrays.stream(EditHistory.class.getDeclaredFields()).anyMatch(CommandDesignTest::isEditCollection);
        assertTrue(holdsEdits, "Give EditHistory undo and redo stacks, such as Deque<OrderEdit> fields");
    }

    @Test
    @DisplayName("EditHistory depends on the OrderEdit interface, not on concrete edits")
    void historyIgnoresConcreteEdits() {
        noClasses()
                .that().haveSimpleName("EditHistory")
                .should().dependOnClassesThat().implement(OrderEdit.class)
                .because("the history should undo any edit, including kinds written later")
                .check(classes());
    }

    @Test
    @DisplayName("EditHistory never touches the Order itself")
    void historyLeavesTheOrderToEdits() {
        noClasses()
                .that().haveSimpleName("EditHistory")
                .should().dependOnClassesThat().haveSimpleName("Order")
                .because("only the edits know how to change an order; the history just runs and stacks them")
                .check(classes());
    }

    private static boolean isEditCollection(Field field) {
        return Collection.class.isAssignableFrom(field.getType())
                && field.getGenericType() instanceof ParameterizedType parameterized
                && parameterized.getActualTypeArguments()[0] == OrderEdit.class;
    }

    private static JavaClasses classes() {
        return new ClassFileImporter().importPackagesOf(EditHistory.class);
    }
}
