package librarymanagement;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.fine.FinePolicy;
import librarymanagement.notify.BookReadyListener;
import librarymanagement.service.Library;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Library depends on the repository interfaces, never on the in-memory classes")
    void libraryNamesOnlyTheInterfaces() {
        JavaClasses classes = new ClassFileImporter().importPackages("librarymanagement");
        noClasses()
                .that().haveSimpleName("Library")
                .should().dependOnClassesThat().haveSimpleNameStartingWith("InMemory")
                .because("the caller chooses where books are kept, so a database can replace the maps without editing Library")
                .check(classes);
    }

    @Test
    @DisplayName("Library depends only on the FinePolicy interface, never on a concrete fine rule")
    void libraryNamesOnlyThePolicyInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("librarymanagement");
        noClasses()
                .that().haveSimpleName("Library")
                .should().dependOnClassesThat().implement(FinePolicy.class)
                .because("Main chooses the fine rules and injects them, so a new rule never edits Library")
                .check(classes);
    }

    @Test
    @DisplayName("Library depends only on the BookReadyListener interface, never on a concrete notifier")
    void libraryNamesOnlyTheListenerInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("librarymanagement");
        noClasses()
                .that().haveSimpleName("Library")
                .should().dependOnClassesThat().implement(BookReadyListener.class)
                .because("any number of notifiers can subscribe, and adding a new one never edits Library")
                .check(classes);
    }

    @Test
    @DisplayName("Library keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Library.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Library may change who has which book");
        }
    }
}
