package dailygrind.chess;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class FlyweightDesignTest {
    @Test
    @DisplayName("PieceType keeps only final fields, so one object can be shared safely")
    void pieceTypeIsImmutable() {
        for (Field field : PieceType.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isFinal(field.getModifiers()),
                    "Make PieceType's field '" + field.getName() + "' final: every piece of that kind sees it");
        }
    }

    @Test
    @DisplayName("Piece holds a PieceType and keeps no sprite of its own")
    void pieceHoldsTheSharedType() {
        Field[] fields = Piece.class.getDeclaredFields();
        assertTrue(
                Arrays.stream(fields).anyMatch(field -> field.getType() == PieceType.class),
                "Give Piece a PieceType field: that is the shared part");
        assertFalse(
                Arrays.stream(fields).anyMatch(field -> field.getType() == byte[].class),
                "Piece should not keep a sprite: the sprite belongs to the shared PieceType");
    }

    @Test
    @DisplayName("PieceType's constructor is not public, so pieces must go through the factory")
    void constructorIsNotPublic() {
        assertEquals(
                0,
                PieceType.class.getConstructors().length,
                "Make PieceType's constructor package-private so every piece gets its type from PieceTypes");
    }

    @Test
    @DisplayName("No class but PieceTypes creates PieceType objects")
    void onlyTheFactoryCreatesTypes() {
        noClasses()
                .that().doNotHaveSimpleName("PieceTypes")
                .should().callConstructor(PieceType.class, Kind.class, Color.class)
                .because("a PieceType made outside the factory is a copy that nobody shares")
                .check(new ClassFileImporter().importPackagesOf(PieceType.class));
    }
}
