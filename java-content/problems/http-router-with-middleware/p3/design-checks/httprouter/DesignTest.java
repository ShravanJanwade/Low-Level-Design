package httprouter;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import httprouter.routing.Router;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Router keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Router.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the router may change its routes");
        }
    }

    @Test
    @DisplayName("requests and responses know nothing about routing")
    void modelStaysPlain() {
        JavaClasses classes = new ClassFileImporter().importPackages("httprouter");
        noClasses()
                .that().resideInAPackage("httprouter.model")
                .should().dependOnClassesThat().resideInAPackage("httprouter.routing")
                .because("a request and a response are plain values that any router or test can build")
                .check(classes);
    }
}
