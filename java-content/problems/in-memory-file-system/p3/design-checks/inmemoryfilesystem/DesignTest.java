package inmemoryfilesystem;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaModifier;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import inmemoryfilesystem.service.FileSystem;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("every instance field in the file system's classes is private")
    void fieldsArePrivate() {
        fields().that().areDeclaredInClassesThat().haveSimpleNameNotEndingWith("Test")
                .and().areNotStatic()
                .and().doNotHaveModifier(JavaModifier.SYNTHETIC)
                .should().bePrivate()
                .because("only the file system's own methods may change the tree")
                .allowEmptyShould(true)
                .check(classes());
    }

    @Test
    @DisplayName("FileSystem hands out names and text, never its nodes")
    void nodesStayInside() {
        for (Method method : FileSystem.class.getDeclaredMethods()) {
            Class<?> type = method.getReturnType();
            if (Modifier.isPublic(method.getModifiers())) {
                assertTrue(
                        type.isPrimitive() || type.getName().startsWith("java."),
                        method.getName() + " returns " + type.getSimpleName()
                                + ": a caller holding a node could change the tree behind the file system's back");
            }
        }
    }

    @Test
    @DisplayName("the model never depends on the search package, so a new kind of search never edits a node")
    void modelKnowsNothingOfSearch() {
        noClasses().that().resideInAPackage("inmemoryfilesystem.model..")
                .should().dependOnClassesThat().resideInAPackage("inmemoryfilesystem.search..")
                .because("nodes accept visitors; the searches themselves live in the search package")
                .check(classes());
    }

    private static JavaClasses classes() {
        return new ClassFileImporter().importPackages("inmemoryfilesystem");
    }
}
