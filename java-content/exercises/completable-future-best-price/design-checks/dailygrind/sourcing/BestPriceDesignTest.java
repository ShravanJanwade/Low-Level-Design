package dailygrind.sourcing;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class BestPriceDesignTest {
    @Test
    @DisplayName("BestPrice composes futures instead of starting threads or executors")
    void composesFutures() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(BestPrice.class);
        noClasses()
                .that()
                .haveSimpleNameStartingWith("BestPrice")
                .and()
                .haveSimpleNameNotEndingWith("Test")
                .should()
                .dependOnClassesThat()
                .areAssignableTo(Thread.class)
                .orShould()
                .dependOnClassesThat()
                .areAssignableTo(Executor.class)
                .orShould()
                .dependOnClassesThat()
                .areAssignableTo(Executors.class)
                .because("the roasters already return futures; chain them instead")
                .check(classes);
    }

    @Test
    @DisplayName("BestPrice keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : BestPrice.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(Modifier.isFinal(modifiers), field.getName() + " should be final");
        }
    }
}
