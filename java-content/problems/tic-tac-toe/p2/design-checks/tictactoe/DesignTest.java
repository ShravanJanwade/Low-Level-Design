package tictactoe;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaMethodCall;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.model.LineCounters;
import tictactoe.model.Mark;
import tictactoe.service.Game;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Game keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Game.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Game may change whose turn it is and how the game stands");
        }
    }

    @Test
    @DisplayName("LineCounters keeps only counters: every field is an int or an int array")
    void countersHoldOnlyCounts() {
        for (Field field : LineCounters.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            Class<?> type = field.getType();
            assertTrue(
                    type == int.class || type == int[].class,
                    field.getName() + " is a " + type.getSimpleName()
                            + ": LineCounters should keep only counts, so recording a move never looks at other cells");
        }
    }

    @Test
    @DisplayName("the game asks LineCounters after each move instead of scanning the board")
    void countersAreUsed() {
        JavaClasses classes = new ClassFileImporter().importPackages("tictactoe");
        Set<String> callers = classes.get(LineCounters.class)
                .getMethod("record", int.class, int.class, Mark.class)
                .getCallsOfSelf()
                .stream()
                .map(JavaMethodCall::getOriginOwner)
                .map(owner -> owner.getSimpleName())
                .filter(name -> !name.endsWith("Test"))
                .collect(Collectors.toSet());

        assertFalse(callers.isEmpty(), "Call LineCounters.record from the class that places marks, and use its answer as the win check");
    }
}
