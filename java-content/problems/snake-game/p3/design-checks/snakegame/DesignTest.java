package snakegame;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Deque;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakegame.service.SnakeGame;
import snakegame.strategy.EdgeRule;
import snakegame.strategy.FoodSource;
import snakegame.strategy.ScoringRule;

@DisplayName("Design checks")
class DesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("snakegame");

    @Test
    @DisplayName("the snake's body is kept in a Deque, so moving costs the same at any length")
    void bodyIsADeque() {
        assertTrue(hasFieldOf(Deque.class), "Keep the body in a Deque: add the head at one end and drop the tail at the other");
    }

    @Test
    @DisplayName("a Set of the snake's cells sits beside the Deque, so a collision check is one lookup")
    void cellsAreASet() {
        assertTrue(hasFieldOf(Set.class), "Keep the snake's cells in a Set too, so occupies(cell) never walks the body");
    }

    @Test
    @DisplayName("SnakeGame depends only on the EdgeRule, FoodSource and ScoringRule interfaces, never on a concrete rule")
    void gameNamesOnlyTheInterfaces() {
        noClasses()
                .that().haveSimpleName("SnakeGame")
                .should().dependOnClassesThat().implement(EdgeRule.class)
                .orShould().dependOnClassesThat().implement(FoodSource.class)
                .orShould().dependOnClassesThat().implement(ScoringRule.class)
                .because("Main chooses the edges, the food and the scoring, so a new rule never edits SnakeGame")
                .check(classes);
    }

    @Test
    @DisplayName("SnakeGame keeps every field private")
    void fieldsArePrivate() {
        for (Field field : SnakeGame.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the game may move the snake");
        }
    }

    private boolean hasFieldOf(Class<?> type) {
        return classes.stream()
                .filter(owner -> !owner.getSimpleName().endsWith("Test"))
                .flatMap(owner -> owner.getFields().stream())
                .anyMatch(field -> field.getRawType().isAssignableTo(type));
    }
}
