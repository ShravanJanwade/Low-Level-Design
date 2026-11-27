package tictactoe;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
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
}
