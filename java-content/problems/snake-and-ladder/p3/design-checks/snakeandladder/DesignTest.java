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
import snakeandladder.cell.BoostCell;
import snakeandladder.cell.Cell;
import snakeandladder.cell.TrapCell;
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
    @DisplayName("BoostCell and TrapCell implement Cell")
    void newCellsAreCells() {
        assertTrue(Cell.class.isAssignableFrom(BoostCell.class), "BoostCell should implement Cell");
        assertTrue(Cell.class.isAssignableFrom(TrapCell.class), "TrapCell should implement Cell");
    }

    @Test
    @DisplayName("neither Board nor Game names BoostCell or TrapCell")
    void newCellsArriveThroughPlace() {
        JavaClasses classes = new ClassFileImporter().importPackages("snakeandladder");
        noClasses()
                .that().haveSimpleName("Board").or().haveSimpleName("Game")
                .should().dependOnClassesThat().haveSimpleName("BoostCell")
                .orShould().dependOnClassesThat().haveSimpleName("TrapCell")
                .because("new cells arrive through Builder.place, so adding one never edits the board or the game loop")
                .check(classes);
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
