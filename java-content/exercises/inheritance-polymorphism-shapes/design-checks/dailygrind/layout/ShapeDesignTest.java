package dailygrind.layout;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ShapeDesignTest {
    @Test
    @DisplayName("Circle overrides area()")
    void circleOverridesArea() {
        assertTrue(declaresArea(Circle.class), "Override area() in Circle, so a circle computes its own area");
    }

    @Test
    @DisplayName("Rectangle overrides area()")
    void rectangleOverridesArea() {
        assertTrue(declaresArea(Rectangle.class), "Override area() in Rectangle, so a rectangle computes its own area");
    }

    @Test
    @DisplayName("FloorPlanner depends only on Shape, not on Circle or Rectangle")
    void plannerDependsOnlyOnShape() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(FloorPlanner.class);
        noClasses()
                .that().haveSimpleName("FloorPlanner")
                .should().dependOnClassesThat().haveSimpleName("Circle")
                .orShould().dependOnClassesThat().haveSimpleName("Rectangle")
                .because("the planner should work with any shape, including ones added later")
                .check(classes);
    }

    private static boolean declaresArea(Class<?> type) {
        try {
            type.getDeclaredMethod("area");
            return true;
        } catch (NoSuchMethodException e) {
            return false;
        }
    }
}
