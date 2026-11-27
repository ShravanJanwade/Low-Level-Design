package snakeandladder;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;
import snakeandladder.service.Game;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Game depends on the Dice interface, never on a concrete die")
    void gameNamesOnlyTheDiceInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("snakeandladder");
        noClasses()
                .that().haveSimpleName("Game")
                .should().dependOnClassesThat().implement(Dice.class)
                .because("the caller chooses the dice, so tests can script every roll and Main can seed a random die")
                .check(classes);
    }

    @Test
    @DisplayName("Board keeps its special cells as Cell objects")
    void boardHoldsCells() {
        boolean holdsCells = Arrays.stream(Board.class.getDeclaredFields())
                .filter(field -> !Modifier.isStatic(field.getModifiers()))
                .anyMatch(field -> field.getGenericType().getTypeName().contains("snakeandladder.cell.Cell"));

        assertTrue(holdsCells, "Board should keep a map or list of Cell objects, so a new kind of cell is a new class, not a new branch");
    }

    @Test
    @DisplayName("Game keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Game.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Game may move a token or pass the turn");
        }
    }
}
