package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaCodeUnit;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class VisitorDesignTest {
    private static final List<Class<?>> VISITORS = List.of(PriceTotal.class, AllergenReport.class);

    @Test
    @DisplayName("PriceTotal and AllergenReport are MenuVisitors")
    void implementsTheVisitorInterface() {
        for (Class<?> visitor : VISITORS) {
            assertTrue(
                    MenuVisitor.class.isAssignableFrom(visitor),
                    visitor.getSimpleName() + " must implement MenuVisitor, so menu components can accept it");
        }
    }

    @Test
    @DisplayName("the visitors never check a component's type with instanceof")
    void noTypeChecks() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(MenuVisitor.class);
        for (Class<?> visitor : VISITORS) {
            JavaClass javaClass = classes.get(visitor);
            for (JavaCodeUnit unit : javaClass.getCodeUnits()) {
                assertTrue(
                        unit.getInstanceofChecks().isEmpty(),
                        visitor.getSimpleName() + "." + unit.getName() + " uses instanceof; let accept() pick the right visit method");
            }
        }
    }

    @Test
    @DisplayName("the visitors keep no mutable state")
    void noMutableState() {
        for (Class<?> visitor : VISITORS) {
            for (Field field : visitor.getDeclaredFields()) {
                assertTrue(
                        Modifier.isFinal(field.getModifiers()),
                        "Make " + visitor.getSimpleName() + "." + field.getName() + " final, or return the result instead of storing it");
            }
        }
    }
}
