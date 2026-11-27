package texteditor;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import texteditor.buffer.GapBuffer;
import texteditor.command.EditCommand;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("GapBuffer keeps its text in a char array, with no String or StringBuilder field")
    void charArray() {
        Field[] fields = GapBuffer.class.getDeclaredFields();
        assertTrue(Arrays.stream(fields).anyMatch(field -> field.getType() == char[].class),
                "keep the characters and the gap in a char[] field");
        for (Field field : fields) {
            assertFalse(field.getType() == String.class || field.getType() == StringBuilder.class,
                    field.getName() + ": a String or StringBuilder copies the text on every edit in the middle");
        }
    }

    @Test
    @DisplayName("GapBuffer keeps every field private")
    void fieldsArePrivate() {
        for (Field field : GapBuffer.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the buffer may move its gap");
        }
    }

    @Test
    @DisplayName("every EditCommand keeps its fields private and final, so a recorded edit never changes")
    void commandsAreImmutable() {
        JavaClasses classes = new ClassFileImporter().importPackages("texteditor");
        fields()
                .that().areDeclaredInClassesThat().implement(EditCommand.class)
                .should().bePrivate()
                .andShould().beFinal()
                .because("undo and redo replay a command many times, so it must describe one edit exactly")
                .allowEmptyShould(true)
                .check(classes);
    }
}
