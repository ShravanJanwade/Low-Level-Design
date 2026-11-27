package splitwise;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.service.DebtSimplifier;
import splitwise.service.Group;
import splitwise.strategy.EqualSplit;
import splitwise.strategy.ExactSplit;
import splitwise.strategy.PercentSplit;
import splitwise.strategy.SplitStrategy;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Group depends only on the SplitStrategy interface, never on a concrete split")
    void groupNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("splitwise");
        noClasses()
                .that().haveSimpleName("Group")
                .should().dependOnClassesThat().implement(SplitStrategy.class)
                .because("each caller picks the split for its expense, so a new kind of split never edits Group")
                .check(classes);
    }

    @Test
    @DisplayName("Group keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Group.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Group may change who owes whom");
        }
    }

    @Test
    @DisplayName("DebtSimplifier keeps no state between calls")
    void simplifierIsStateless() {
        for (Field field : DebtSimplifier.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isStatic(field.getModifiers()),
                    field.getName() + " should not be an instance field: simplify works from its argument alone");
        }
    }

    @Test
    @DisplayName("each split keeps its numbers in private final fields, so one split can serve many expenses")
    void splitsAreImmutable() {
        for (Class<?> split : List.of(EqualSplit.class, ExactSplit.class, PercentSplit.class)) {
            for (Field field : split.getDeclaredFields()) {
                int modifiers = field.getModifiers();
                assertTrue(
                        Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                        split.getSimpleName() + "." + field.getName() + " should be private and final");
            }
        }
    }
}
