package spreadsheet;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.sheet.Spreadsheet;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Spreadsheet keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Spreadsheet.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the sheet may change its cells");
        }
    }

    @Test
    @DisplayName("the formula package knows nothing about the sheet: formulas read cells through a function")
    void formulasDoNotDependOnTheSheet() {
        JavaClasses classes = new ClassFileImporter().importPackages("spreadsheet");
        noClasses()
                .that().resideInAPackage("spreadsheet.formula")
                .should().dependOnClassesThat().resideInAPackage("spreadsheet.sheet")
                .because("an expression evaluates against any source of cell values, so it can be tested alone")
                .check(classes);
    }
}
