package snakeandladder;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.dice.Dice;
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
    @DisplayName("Game keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Game.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Game may move a token or pass the turn");
        }
    }
}
