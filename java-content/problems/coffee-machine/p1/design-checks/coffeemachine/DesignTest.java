package coffeemachine;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("a Recipe cannot change once it is built: every field is private and final")
    void recipeIsImmutable() {
        for (Field field : Recipe.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            assertTrue(Modifier.isPrivate(field.getModifiers()) && Modifier.isFinal(field.getModifiers()),
                    field.getName() + " should be private and final: a recipe is shared by every drink made from it");
        }
    }

    @Test
    @DisplayName("CoffeeMachine keeps every field private")
    void machineFieldsArePrivate() {
        for (Field field : CoffeeMachine.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the machine may change its recipes and stock");
        }
    }
}
